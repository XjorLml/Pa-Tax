using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using TaxBuddy.Web.Data;
using TaxBuddy.Web.Services;

namespace TaxBuddy.Web.Account;

/// <summary>
/// Account endpoints of the one web app (SDD architecture: Account/), not a public API. Forms post here with
/// antiforgery tokens; every redirect goes to a local address only.
/// </summary>
public static class AccountEndpoints
{
    public const string ExternalSignInPath = "/account/external-signin";
    public const string CallbackPath = "/account/signin/callback";
    public const string SignOutPath = "/account/signout";
    public const string RegisterPath = "/register";

    /// <summary>The starting page, kept in the provider's protected state so cancel can return to it.</summary>
    public const string ReturnUrlItem = "returnUrl";

    /// <summary>The sign-in page's <c>error</c> value for a sign-in that failed, with a way to try again (GS04).</summary>
    public const string FailedError = "failed";

    /// <summary>The sign-in page's <c>error</c> value for an address past its sign-in limit: a request to wait (F19).</summary>
    public const string WaitError = "wait";

    public static string SignInPageAddress(string? returnUrl, string? error = null)
    {
        var address = "/signin?returnUrl=" + Uri.EscapeDataString(LocalAddress.OrHome(returnUrl));
        return error is null ? address : address + "&error=" + Uri.EscapeDataString(error);
    }

    /// <summary>
    /// "Sign in" from any page: back to that page afterwards, except from the sign-in pages themselves.
    /// </summary>
    public static string SignInLinkFor(HttpContext? context)
    {
        var current = LocalAddress.CurrentFor(context);
        var back = current.StartsWith("/signin", StringComparison.Ordinal)
                   || current.StartsWith(RegisterPath, StringComparison.Ordinal)
                   || current.StartsWith("/account/signin", StringComparison.Ordinal)
            ? "/"
            : current;
        return SignInPageAddress(back);
    }

    public static string RegisterPageAddress(string? returnUrl) =>
        RegisterPath + "?returnUrl=" + Uri.EscapeDataString(LocalAddress.OrHome(returnUrl));

    /// <summary>
    /// F19 (SDD abuse limits): the provider's return address is where the site exchanges the code with the provider, and
    /// the provider's handler answers it inside the authentication step, so its limit is checked here, before that step.
    /// Past the limit the browser goes to the sign-in page, which asks the person to wait.
    /// </summary>
    public static IApplicationBuilder UseProviderReturnLimit(this IApplicationBuilder app)
    {
        var limits = app.ApplicationServices.GetRequiredService<RequestLimits>();
        return app.Use(async (context, next) =>
        {
            // Compared as the handlers compare their own address: the whole path, in any letter case.
            var path = context.Request.Path;
            if ((path.Equals(AccountSetup.GoogleReturnPath, StringComparison.OrdinalIgnoreCase)
                 || path.Equals(AccountSetup.MicrosoftReturnPath, StringComparison.OrdinalIgnoreCase))
                && !limits.AllowsSignIn(context, SignInStep.ProviderReturn))
            {
                context.Response.Redirect(SignInPageAddress(null, WaitError));
                return;
            }

            await next(context);
        });
    }

    public static IEndpointRouteBuilder MapAccountEndpoints(this IEndpointRouteBuilder endpoints)
    {
        // "Continue with Google": [FromForm] requires a valid antiforgery token (GS05).
        endpoints.MapPost(ExternalSignInPath, async (
            [FromForm] string? provider, [FromForm] string? returnUrl, HttpContext context,
            SignInManager<TaxBuddyUser> signIn, RequestLimits limits) =>
        {
            if (!limits.AllowsSignIn(context, SignInStep.Start))
            {
                return Results.LocalRedirect(SignInPageAddress(returnUrl, WaitError));
            }

            var schemes = await signIn.GetExternalAuthenticationSchemesAsync();
            if (schemes.FirstOrDefault(s => s.Name == provider) is not { } scheme)
            {
                return Results.BadRequest();
            }

            var local = LocalAddress.OrHome(returnUrl);
            var properties = signIn.ConfigureExternalAuthenticationProperties(
                scheme.Name, CallbackPath + "?returnUrl=" + Uri.EscapeDataString(local));
            properties.Items[ReturnUrlItem] = local;
            return Results.Challenge(properties, [scheme.Name]);
        });

        // Back from the provider: a known sign-in continues; a first sign-in goes to registration (GS01, GS03).
        endpoints.MapGet(CallbackPath, async (
            string? returnUrl, HttpContext context, SignInManager<TaxBuddyUser> signIn, RequestLimits limits) =>
        {
            var local = LocalAddress.OrHome(returnUrl);
            if (!limits.AllowsSignIn(context, SignInStep.Callback))
            {
                return Results.LocalRedirect(SignInPageAddress(local, WaitError));
            }

            if (await signIn.GetExternalLoginInfoAsync() is not { } info)
            {
                return Results.LocalRedirect(SignInPageAddress(local, FailedError));
            }

            var result = await signIn.ExternalLoginSignInAsync(info.LoginProvider, info.ProviderKey, isPersistent: true, bypassTwoFactor: true);
            if (result.Succeeded)
            {
                return Results.LocalRedirect(local);
            }

            return result.IsLockedOut || result.IsNotAllowed
                ? Results.LocalRedirect(SignInPageAddress(local, FailedError))
                : Results.LocalRedirect(RegisterPageAddress(local));
        });

        // "Sign out" ends the session in this browser (GS06).
        endpoints.MapPost(SignOutPath, async ([FromForm] string? returnUrl, SignInManager<TaxBuddyUser> signIn) =>
        {
            await signIn.SignOutAsync();
            return Results.LocalRedirect(Notice.Add("/", Notice.SignedOut));
        });

        return endpoints;
    }
}

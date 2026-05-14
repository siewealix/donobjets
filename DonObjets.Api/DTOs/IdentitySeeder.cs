using DonObjets.Api.Constants;
using DonObjets.Api.Models;
using Microsoft.AspNetCore.Identity;

namespace DonObjets.Api.Data;

public static class IdentitySeeder
{
    public static async Task SeedAsync(
        RoleManager<IdentityRole> roleManager,
        UserManager<ApplicationUser> userManager,
        IConfiguration configuration)
    {
        await SeedRolesAsync(roleManager);
        await SeedDefaultAdminAsync(userManager, configuration);
    }

    private static async Task SeedRolesAsync(RoleManager<IdentityRole> roleManager)
    {
        string[] roles = { AppRoles.Membre, AppRoles.Administrateur };

        foreach (var role in roles)
        {
            var exists = await roleManager.RoleExistsAsync(role);

            if (!exists)
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }
    }

    private static async Task SeedDefaultAdminAsync(
        UserManager<ApplicationUser> userManager,
        IConfiguration configuration)
    {
        var prenom = configuration["DefaultAdmin:Prenom"];
        var nom = configuration["DefaultAdmin:Nom"];
        var email = configuration["DefaultAdmin:Email"];
        var telephone = configuration["DefaultAdmin:Telephone"];
        var ville = configuration["DefaultAdmin:Ville"];
        var password = configuration["DefaultAdmin:Password"];

        if (
            string.IsNullOrWhiteSpace(prenom) ||
            string.IsNullOrWhiteSpace(nom) ||
            string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(ville) ||
            string.IsNullOrWhiteSpace(password)
        )
        {
            return;
        }

        var admin = await userManager.FindByEmailAsync(email);

        if (admin == null)
        {
            admin = new ApplicationUser
            {
                Prenom = prenom.Trim(),
                Nom = nom.Trim(),
                Email = email.Trim(),
                UserName = email.Trim(),
                Ville = ville.Trim(),
                PhoneNumber = string.IsNullOrWhiteSpace(telephone) ? null : telephone.Trim(),
                StatutCompte = AccountStatus.Actif,
                DateInscription = DateTime.UtcNow
            };

            var result = await userManager.CreateAsync(admin, password);

            if (!result.Succeeded)
            {
                throw new InvalidOperationException(
                    "Impossible de créer l’administrateur par défaut : " +
                    string.Join(" | ", result.Errors.Select(e => e.Description))
                );
            }
        }

        var isAdmin = await userManager.IsInRoleAsync(admin, AppRoles.Administrateur);

        if (!isAdmin)
        {
            await userManager.AddToRoleAsync(admin, AppRoles.Administrateur);
        }

        var isMember = await userManager.IsInRoleAsync(admin, AppRoles.Membre);

        if (!isMember)
        {
            await userManager.AddToRoleAsync(admin, AppRoles.Membre);
        }
    }
}
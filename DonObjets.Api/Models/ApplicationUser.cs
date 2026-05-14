using Microsoft.AspNetCore.Identity;

namespace DonObjets.Api.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string Nom { get; set; } = string.Empty;

        public string Prenom { get; set; } = string.Empty;

        public string Ville { get; set; } = string.Empty;

        public string StatutCompte { get; set; } = "Actif";

        public DateTime DateInscription { get; set; } = DateTime.UtcNow;

        public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    }
}

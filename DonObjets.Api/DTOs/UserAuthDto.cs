namespace DonObjets.Api.DTOs
{
    public class UserAuthDto
    {
        public string Id { get; set; } = string.Empty;

        public string Nom { get; set; } = string.Empty;

        public string Prenom { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Ville { get; set; } = string.Empty;

        public string StatutCompte { get; set; } = string.Empty;

        public IList<string> Roles { get; set; } = new List<string>();

    }
}

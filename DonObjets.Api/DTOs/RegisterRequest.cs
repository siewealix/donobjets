using DonObjets.Api.Validations;
using System.ComponentModel.DataAnnotations;

namespace DonObjets.Api.DTOs;

public class RegisterRequest
{
    [Required(ErrorMessage = "Le prénom est obligatoire.")]
    [MaxLength(100)]
    [NoHtml(ErrorMessage = "Le prénom ne doit pas contenir de code HTML ou JavaScript.")]
    public string Prenom { get; set; } = string.Empty;

    [Required(ErrorMessage = "Le nom est obligatoire.")]
    [MaxLength(100)]
    [NoHtml(ErrorMessage = "Le nom ne doit pas contenir de code HTML ou JavaScript.")]
    public string Nom { get; set; } = string.Empty;

    [Required(ErrorMessage = "L’adresse e-mail est obligatoire.")]
    [EmailAddress(ErrorMessage = "L’adresse e-mail n’est pas valide.")]
    [MaxLength(191)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(30)]
    [NoHtml(ErrorMessage = "Le téléphone ne doit pas contenir de code HTML ou JavaScript.")]
    public string? Telephone { get; set; }

    [Required(ErrorMessage = "La ville est obligatoire.")]
    [MaxLength(100)]
    [NoHtml(ErrorMessage = "La ville ne doit pas contenir de code HTML ou JavaScript.")]
    public string Ville { get; set; } = string.Empty;

    [Required(ErrorMessage = "Le mot de passe est obligatoire.")]
    [MinLength(12, ErrorMessage = "Le mot de passe doit contenir au moins 12 caractères.")]
    public string Password { get; set; } = string.Empty;

    [Required(ErrorMessage = "La confirmation du mot de passe est obligatoire.")]
    public string ConfirmPassword { get; set; } = string.Empty;
}
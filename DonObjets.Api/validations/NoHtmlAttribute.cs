using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace DonObjets.Api.Validations;

public class NoHtmlAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        if (value == null)
        {
            return ValidationResult.Success;
        }

        var text = value.ToString();

        if (string.IsNullOrWhiteSpace(text))
        {
            return ValidationResult.Success;
        }

        if (ContainsHtmlOrScript(text))
        {
            var fieldName = validationContext.DisplayName;

            return new ValidationResult(
                ErrorMessage ?? $"Le champ {fieldName} ne doit pas contenir de code HTML ou JavaScript."
            );
        }

        return ValidationResult.Success;
    }

    private static bool ContainsHtmlOrScript(string value)
    {
        var patterns = new[]
        {
            @"<\s*script\b",
            @"<\s*/\s*script\s*>",
            @"<[^>]+>",
            @"javascript\s*:",
            @"on\w+\s*=",
            @"data\s*:\s*text/html",
            @"vbscript\s*:"
        };

        return patterns.Any(pattern =>
            Regex.IsMatch(value, pattern, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)
        );
    }
}
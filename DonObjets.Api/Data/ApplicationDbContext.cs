using DonObjets.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace DonObjets.Api.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    private const int IdentityIdMaxLength = 85;
    private const int IdentityCompositePartMaxLength = 80;
    private const int IdentityNormalizedMaxLength = 191;

    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<LoginAttempt> LoginAttempts => Set<LoginAttempt>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(u => u.Id)
                .HasMaxLength(IdentityIdMaxLength);

            entity.Property(u => u.UserName)
                .HasMaxLength(IdentityNormalizedMaxLength);

            entity.Property(u => u.NormalizedUserName)
                .HasMaxLength(IdentityNormalizedMaxLength);

            entity.Property(u => u.Email)
                .HasMaxLength(IdentityNormalizedMaxLength);

            entity.Property(u => u.NormalizedEmail)
                .HasMaxLength(IdentityNormalizedMaxLength);

            entity.Property(u => u.Nom)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(u => u.Prenom)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(u => u.Ville)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(u => u.StatutCompte)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(u => u.DateInscription)
                .IsRequired();
        });

        builder.Entity<IdentityRole>(entity =>
        {
            entity.Property(r => r.Id)
                .HasMaxLength(IdentityIdMaxLength);

            entity.Property(r => r.Name)
                .HasMaxLength(IdentityNormalizedMaxLength);

            entity.Property(r => r.NormalizedName)
                .HasMaxLength(IdentityNormalizedMaxLength);
        });

        builder.Entity<IdentityUserRole<string>>(entity =>
        {
            entity.Property(ur => ur.UserId)
                .HasMaxLength(IdentityIdMaxLength);

            entity.Property(ur => ur.RoleId)
                .HasMaxLength(IdentityIdMaxLength);
        });

        builder.Entity<IdentityUserClaim<string>>(entity =>
        {
            entity.Property(uc => uc.UserId)
                .HasMaxLength(IdentityIdMaxLength);
        });

        builder.Entity<IdentityRoleClaim<string>>(entity =>
        {
            entity.Property(rc => rc.RoleId)
                .HasMaxLength(IdentityIdMaxLength);
        });

        builder.Entity<IdentityUserLogin<string>>(entity =>
        {
            entity.Property(ul => ul.LoginProvider)
                .HasMaxLength(IdentityCompositePartMaxLength);

            entity.Property(ul => ul.ProviderKey)
                .HasMaxLength(IdentityCompositePartMaxLength);

            entity.Property(ul => ul.UserId)
                .HasMaxLength(IdentityIdMaxLength);
        });

        builder.Entity<IdentityUserToken<string>>(entity =>
        {
            entity.Property(ut => ut.UserId)
                .HasMaxLength(IdentityIdMaxLength);

            entity.Property(ut => ut.LoginProvider)
                .HasMaxLength(IdentityCompositePartMaxLength);

            entity.Property(ut => ut.Name)
                .HasMaxLength(IdentityCompositePartMaxLength);
        });

        builder.Entity<RefreshToken>(entity =>
        {
            entity.HasKey(rt => rt.Id);

            entity.Property(rt => rt.UserId)
                .HasMaxLength(IdentityIdMaxLength)
                .IsRequired();

            entity.Property(rt => rt.TokenHash)
                .HasMaxLength(128)
                .IsRequired();

            entity.Property(rt => rt.CreatedAt)
                .IsRequired();

            entity.Property(rt => rt.ExpiresAt)
                .IsRequired();

            entity.Property(rt => rt.ReplacedByTokenHash)
                .HasMaxLength(128);

            entity.Property(rt => rt.CreatedByIp)
                .HasMaxLength(60);

            entity.Property(rt => rt.RevokedByIp)
                .HasMaxLength(60);

            entity.HasIndex(rt => rt.TokenHash)
                .IsUnique();

            entity.HasOne(rt => rt.User)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(rt => rt.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<LoginAttempt>(entity =>
        {
            entity.HasKey(la => la.Id);

            entity.Property(la => la.IpAdresse)
                .HasMaxLength(60)
                .IsRequired();

            entity.Property(la => la.AttemptCount)
                .IsRequired();

            entity.Property(la => la.LastAttemptAt)
                .IsRequired();

            entity.Property(la => la.LockedUntil);

            entity.HasIndex(la => la.IpAdresse)
                .IsUnique();
        });
    }
}
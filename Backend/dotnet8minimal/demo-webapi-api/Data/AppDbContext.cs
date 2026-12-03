using demo_webapi_api.Models;
using Microsoft.EntityFrameworkCore;

namespace demo_webapi_api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<Listing> Listings => Set<Listing>();
        public DbSet<Category> Categories => Set<Category>();
        public DbSet<ListingImage> ListingImages => Set<ListingImage>();
        public DbSet<ListingLocation> ListingLocations => Set<ListingLocation>();
        public DbSet<Location> Locations => Set<Location>();
        public DbSet<Favorite> Favorites => Set<Favorite>();
        public DbSet<RentalBooking> RentalBookings => Set<RentalBooking>();
        public DbSet<RentalPayment> RentalPayments => Set<RentalPayment>();
        public DbSet<AvailabilityBlock> AvailabilityBlocks => Set<AvailabilityBlock>();
        public DbSet<AdminUser> AdminUsers => Set<AdminUser>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.HasDefaultSchema("rentify_api");
            modelBuilder.Entity<User>(entity =>
            {
                entity.ToTable("users", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(u => u.Id);
                entity.Property(u => u.Id).HasColumnName("id");
                entity.Property(u => u.FullName).HasColumnName("full_name").IsRequired().HasMaxLength(200);
                entity.Property(u => u.Email).HasColumnName("email").IsRequired().HasMaxLength(255);
                entity.Property(u => u.Phone).HasColumnName("phone").HasMaxLength(50);
                entity.Property(u => u.PasswordHash).HasColumnName("password_hash").IsRequired().HasMaxLength(255);
                entity.Property(u => u.AvatarUrl).HasColumnName("avatar_url").HasMaxLength(500);
                entity.Property(u => u.Role).HasColumnName("role").HasMaxLength(20);
                entity.Ignore(u => u.Location);
                entity.Property(u => u.Status).HasColumnName("status").IsRequired().HasMaxLength(20);
                entity.Property(u => u.JoinedDate).HasColumnName("joined_date").HasColumnType("date");
                entity.Property(u => u.CreatedAt).HasColumnName("created_at");
                entity.Property(u => u.UpdatedAt).HasColumnName("updated_at");
                entity.HasIndex(u => u.Email).IsUnique();
            });

            modelBuilder.Entity<Listing>(entity =>
            {
                entity.ToTable("items", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(item => item.Id);
                entity.Property(item => item.Id).HasColumnName("id");
                entity.Property(item => item.OwnerId).HasColumnName("owner_id");
                entity.Property(item => item.Title).HasColumnName("title").IsRequired().HasMaxLength(200);
                entity.Property(item => item.Description).HasColumnName("description");
                entity.Property(item => item.Price).HasColumnName("price").HasPrecision(10, 2);
                entity.Property(item => item.PricePeriod).HasColumnName("price_period").IsRequired().HasMaxLength(10);
                entity.Property(item => item.IsFeatured).HasColumnName("is_featured");
                entity.Property(item => item.IsActive).HasColumnName("is_active");
                entity.Property(item => item.CategoryId).HasColumnName("category_id");
                entity.Property(item => item.CreatedAt).HasColumnName("created_at");
                entity.Property(item => item.UpdatedAt).HasColumnName("updated_at");
            });

            modelBuilder.Entity<Category>(entity =>
            {
                entity.ToTable("categories", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(category => category.Id);
                entity.Property(category => category.Id).HasColumnName("id");
                entity.Property(category => category.Name).HasColumnName("name").IsRequired().HasMaxLength(100);
                entity.Property(category => category.Slug).HasColumnName("slug").IsRequired().HasMaxLength(100);
                entity.Property(category => category.Icon).HasColumnName("icon").HasMaxLength(50);
            });

            modelBuilder.Entity<ListingImage>(entity =>
            {
                entity.ToTable("item_images", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(image => image.Id);
                entity.Property(image => image.Id).HasColumnName("id");
                entity.Property(image => image.ListingId).HasColumnName("item_id");
                entity.Property(image => image.ImageUrl).HasColumnName("image_url").IsRequired().HasMaxLength(500);
                entity.Property(image => image.IsPrimary).HasColumnName("is_primary");
                entity.Property(image => image.SortOrder).HasColumnName("sort_order");
            });

            modelBuilder.Entity<ListingLocation>(entity =>
            {
                entity.ToTable("item_locations", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(link => new { link.ListingId, link.LocationId });
                entity.Property(link => link.ListingId).HasColumnName("item_id");
                entity.Property(link => link.LocationId).HasColumnName("location_id");
            });

            modelBuilder.Entity<Location>(entity =>
            {
                entity.ToTable("locations", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(location => location.Id);
                entity.Property(location => location.Id).HasColumnName("id");
                entity.Property(location => location.City).HasColumnName("city").IsRequired().HasMaxLength(100);
                entity.Property(location => location.State).HasColumnName("state").HasMaxLength(100);
            });

            modelBuilder.Entity<Favorite>(entity =>
            {
                entity.ToTable("Favorites", "rentify_api", table => table.ExcludeFromMigrations());
                entity.HasKey(favorite => favorite.Id);
                entity.Property(favorite => favorite.Id).HasColumnName("Id");
                entity.Property(favorite => favorite.UserId).HasColumnName("UserId");
                entity.Property(favorite => favorite.ListingId).HasColumnName("ListingId");
                entity.Property(favorite => favorite.CreatedAt).HasColumnName("CreatedAt");
            });

            modelBuilder.Entity<RentalBooking>(entity =>
            {
                entity.ToTable("RentalBookings", "rentify_api", table => table.ExcludeFromMigrations());
                entity.HasKey(booking => booking.Id);
                entity.Property(booking => booking.Id).HasColumnName("Id");
                entity.Property(booking => booking.RenterId).HasColumnName("RenterId");
                entity.Property(booking => booking.ListingId).HasColumnName("ListingId");
                entity.Property(booking => booking.StartDate).HasColumnName("StartDate").HasColumnType("date");
                entity.Property(booking => booking.EndDate).HasColumnName("EndDate").HasColumnType("date");
                entity.Property(booking => booking.Status).HasColumnName("Status").IsRequired().HasMaxLength(32);
                entity.Property(booking => booking.PaymentMethod).HasColumnName("PaymentMethod").IsRequired().HasMaxLength(32);
                entity.Property(booking => booking.Subtotal).HasColumnName("Subtotal").HasPrecision(18, 2);
                entity.Property(booking => booking.ServiceFee).HasColumnName("ServiceFee").HasPrecision(18, 2);
                entity.Property(booking => booking.DamageInsurance).HasColumnName("DamageInsurance").HasPrecision(18, 2);
                entity.Property(booking => booking.Total).HasColumnName("Total").HasPrecision(18, 2);
                entity.Property(booking => booking.CreatedAt).HasColumnName("CreatedAt");
            });

            modelBuilder.Entity<RentalPayment>(entity =>
            {
                entity.ToTable("rental_payments", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(payment => payment.Id);
                entity.Property(payment => payment.Id).HasColumnName("id");
                entity.Property(payment => payment.RentalOrderId).HasColumnName("order_id");
                entity.Property(payment => payment.Amount).HasColumnName("amount").HasPrecision(18, 2);
                entity.Property(payment => payment.PaymentMethod).HasColumnName("payment_method").HasMaxLength(32);
                entity.Property(payment => payment.Status).HasColumnName("status").IsRequired().HasMaxLength(32);
                entity.Property(payment => payment.PaidAt).HasColumnName("paid_at");
            });

            modelBuilder.Entity<AvailabilityBlock>(entity =>
            {
                entity.ToTable("item_availability", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(block => block.Id);
                entity.Property(block => block.Id).HasColumnName("id");
                entity.Property(block => block.ListingId).HasColumnName("item_id");
                entity.Property(block => block.StartDate).HasColumnName("start_date").HasColumnType("date");
                entity.Property(block => block.EndDate).HasColumnName("end_date").HasColumnType("date");
            });

            modelBuilder.Entity<AdminUser>(entity =>
            {
                entity.ToTable("admin_users", "dbo", table => table.ExcludeFromMigrations());
                entity.HasKey(admin => admin.Id);
                entity.Property(admin => admin.Id).HasColumnName("id");
                entity.Property(admin => admin.FullName).HasColumnName("full_name").IsRequired().HasMaxLength(200);
                entity.Property(admin => admin.Email).HasColumnName("email").HasMaxLength(255);
                entity.Property(admin => admin.Status).HasColumnName("status").HasMaxLength(20);
            });
        }
    }
}
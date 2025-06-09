using System.ComponentModel.DataAnnotations;

namespace AdminRadioBiss.Models
{
    public class BillboardCategory
    {
        public string Id { get; set; } = string.Empty;
        
        [Required]
        public string Name { get; set; } = string.Empty;
        
        public string? Description { get; set; }
        
        public string? CreatedBy { get; set; }
        
        public DateTime CreatedAt { get; set; }
        
        public string? UpdatedBy { get; set; }
        
        public DateTime? UpdatedAt { get; set; }
        
        public bool Active { get; set; } = true;
        
        public DateTime? InactivatedAt { get; set; }
    }
}

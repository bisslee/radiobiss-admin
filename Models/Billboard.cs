using System.ComponentModel.DataAnnotations;

namespace AdminRadioBiss.Models
{
    public class Billboard
    {
        public string Id { get; set; } = string.Empty;
        
        [Required]
        public string Name { get; set; } = string.Empty;
        
        public string? Alias { get; set; }
        
        public string? Description { get; set; }
        
        public string? PageLink { get; set; }
        
        public string? ImageLink { get; set; }
        
        public string? AltText { get; set; }
        
        public string? Target { get; set; }
        
        public DateTime? InitialShow { get; set; }
        
        public DateTime? EndShow { get; set; }
        
        public string? BillboardCategoryId { get; set; }
        
        public BillboardCategory? BillboardCategory { get; set; }
        
        public int Order { get; set; }
        
        public string? CreatedBy { get; set; }
        
        public DateTime CreatedAt { get; set; }
        
        public string? UpdatedBy { get; set; }
        
        public DateTime? UpdatedAt { get; set; }
        
        public bool Active { get; set; } = true;
        
        public DateTime? InactivatedAt { get; set; }
    }
}

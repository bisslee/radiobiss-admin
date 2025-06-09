using System.ComponentModel.DataAnnotations;

namespace AdminRadioBiss.Models
{
    public class Show
    {
        public int Id { get; set; }
        
        [Required]
        public string Title { get; set; } = string.Empty;
        
        public string? Alias { get; set; }
        
        public string? SpeakerName { get; set; }
        
        public DayOfWeek? DayOfWeek { get; set; }
        
        public TimeSpan? StartTime { get; set; }
        
        public TimeSpan? EndTime { get; set; }
        
        public string? Description { get; set; }
        
        public bool Active { get; set; } = true;
        
        public DateTime CreatedAt { get; set; }
        
        public DateTime? UpdatedAt { get; set; }
    }
    
    public class ShowComplete : Show
    {
        public List<Schedule> Schedules { get; set; } = new();
        
        public string? ImageUrl { get; set; }
        
        public string? Category { get; set; }
    }
}

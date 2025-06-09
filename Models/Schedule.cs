using System.ComponentModel.DataAnnotations;

namespace AdminRadioBiss.Models
{
    public class Schedule
    {
        public int Id { get; set; }
        
        public int ShowId { get; set; }
        
        public Show? Show { get; set; }
        
        public DayOfWeek DayOfWeek { get; set; }
        
        [Required]
        public TimeSpan StartTime { get; set; }
        
        [Required]
        public TimeSpan EndTime { get; set; }
        
        public bool Active { get; set; } = true;
        
        public DateTime CreatedAt { get; set; }
        
        public DateTime? UpdatedAt { get; set; }
    }
}

using AdminRadioBiss.Models;

namespace AdminRadioBiss.Services
{
    public interface IShowService
    {
        Task<List<Show>> GetShowsAsync(string? titleFilter = null, string? speakerFilter = null, DayOfWeek? dayFilter = null, bool? activeFilter = null);
        Task<Show?> GetShowByIdAsync(int id);
        Task<ShowComplete?> GetShowCompleteByIdAsync(int id);
        Task<List<Schedule>> GetSchedulesAsync();
    }
}

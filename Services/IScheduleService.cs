using AdminRadioBiss.Models;

namespace AdminRadioBiss.Services
{
    public interface IScheduleService
    {
        Task<List<Schedule>> GetSchedulesAsync();
        Task<Schedule?> GetScheduleByIdAsync(int id);
    }
}

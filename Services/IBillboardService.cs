using AdminRadioBiss.Models;

namespace AdminRadioBiss.Services
{
    public interface IBillboardService
    {
        Task<List<Billboard>> GetBillboardsAsync(string? nameFilter = null, string? categoryFilter = null);
        Task<Billboard?> GetBillboardByIdAsync(string id);
        Task<List<BillboardCategory>> GetCategoriesAsync();
    }
}

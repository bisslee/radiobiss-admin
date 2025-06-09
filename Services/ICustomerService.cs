using AdminRadioBiss.Models;

namespace AdminRadioBiss.Services
{
    public interface ICustomerService
    {
        Task<List<Customer>> GetCustomersAsync(string? nameFilter = null, string? emailFilter = null, bool? activeFilter = null);
        Task<Customer?> GetCustomerByIdAsync(int id);
        Task<bool> CreateCustomerAsync(Customer customer);
        Task<bool> UpdateCustomerAsync(int id, Customer customer);
        Task<bool> DeleteCustomerAsync(int id);
    }
}

using AdminRadioBiss.Models;
using System.Net.Http.Json;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace AdminRadioBiss.Services
{
    public class CustomerService : ICustomerService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IAuthService _authService;

        public CustomerService(IHttpClientFactory httpClientFactory, IAuthService authService)
        {
            _httpClientFactory = httpClientFactory;
            _authService = authService;
        }

        private async Task<HttpClient> GetHttpClientAsync()
        {
            var httpClient = _httpClientFactory.CreateClient("RadioBissApi");
            var token = await _authService.GetTokenAsync();
            if (!string.IsNullOrEmpty(token))
            {
                httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
            }
            return httpClient;
        }

        public async Task<List<Customer>> GetCustomersAsync(string? nameFilter = null, string? emailFilter = null, bool? activeFilter = null)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var queryParams = new List<string>();
                
                if (!string.IsNullOrEmpty(nameFilter))
                    queryParams.Add($"name={Uri.EscapeDataString(nameFilter)}");
                
                if (!string.IsNullOrEmpty(emailFilter))
                    queryParams.Add($"email={Uri.EscapeDataString(emailFilter)}");
                
                if (activeFilter.HasValue)
                    queryParams.Add($"active={activeFilter.Value}");

                var query = queryParams.Count > 0 ? "?" + string.Join("&", queryParams) : "";
                var response = await httpClient.GetFromJsonAsync<List<Customer>>($"Customer{query}");
                return response ?? new List<Customer>();
            }
            catch
            {
                return new List<Customer>();
            }
        }

        public async Task<Customer?> GetCustomerByIdAsync(int id)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                return await httpClient.GetFromJsonAsync<Customer>($"Customer/{id}");
            }
            catch
            {
                return null;
            }
        }

        public async Task<bool> CreateCustomerAsync(Customer customer)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var response = await httpClient.PostAsJsonAsync("Customer", customer);
                return response.IsSuccessStatusCode;
            }
            catch
            {
                return false;
            }
        }

        public async Task<bool> UpdateCustomerAsync(int id, Customer customer)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var response = await httpClient.PutAsJsonAsync($"Customer/{id}", customer);
                return response.IsSuccessStatusCode;
            }
            catch
            {
                return false;
            }
        }

        public async Task<bool> DeleteCustomerAsync(int id)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var response = await httpClient.DeleteAsync($"Customer/{id}");
                return response.IsSuccessStatusCode;
            }
            catch
            {
                return false;
            }
        }
    }
}

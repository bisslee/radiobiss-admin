using AdminRadioBiss.Models;
using System.Net.Http.Json;
using System.Net.Http.Headers;

namespace AdminRadioBiss.Services
{
    public class BillboardService : IBillboardService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IAuthService _authService;

        public BillboardService(IHttpClientFactory httpClientFactory, IAuthService authService)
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

        public async Task<List<Billboard>> GetBillboardsAsync(string? nameFilter = null, string? categoryFilter = null)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var queryParams = new List<string>();
                
                if (!string.IsNullOrEmpty(nameFilter))
                    queryParams.Add($"name={Uri.EscapeDataString(nameFilter)}");
                
                if (!string.IsNullOrEmpty(categoryFilter))
                    queryParams.Add($"category={Uri.EscapeDataString(categoryFilter)}");

                var query = queryParams.Count > 0 ? "?" + string.Join("&", queryParams) : "";
                var response = await httpClient.GetFromJsonAsync<ApiResponse<List<Billboard>>>($"billboards{query}");
                return response?.Data?.Response ?? new List<Billboard>();
            }
            catch
            {
                return new List<Billboard>();
            }
        }

        public async Task<Billboard?> GetBillboardByIdAsync(string id)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var response = await httpClient.GetFromJsonAsync<ApiResponse<Billboard>>($"billboards/{id}");
                return response?.Data?.Response;
            }
            catch
            {
                return null;
            }
        }

        public async Task<List<BillboardCategory>> GetCategoriesAsync()
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var response = await httpClient.GetFromJsonAsync<ApiResponse<List<BillboardCategory>>>("billboards/categories");
                return response?.Data?.Response ?? new List<BillboardCategory>();
            }
            catch
            {
                return new List<BillboardCategory>();
            }
        }
    }
}

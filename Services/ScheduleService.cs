using AdminRadioBiss.Models;
using Blazored.LocalStorage;
using System.Net.Http.Headers;

namespace AdminRadioBiss.Services
{
    public class ScheduleService : IScheduleService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILocalStorageService _localStorage;

        public ScheduleService(IHttpClientFactory httpClientFactory, ILocalStorageService localStorage)
        {
            _httpClientFactory = httpClientFactory;
            _localStorage = localStorage;
        }

        private async Task<HttpClient> GetHttpClientAsync()
        {
            var httpClient = _httpClientFactory.CreateClient("RadioBissApi");
            var token = await _localStorage.GetItemAsync<string>("authToken");
            if (!string.IsNullOrEmpty(token))
            {
                httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
            }
            return httpClient;
        }

        public async Task<List<Schedule>> GetSchedulesAsync()
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var response = await httpClient.GetFromJsonAsync<ApiResponse<List<Schedule>>>("shows/schedules");
                return response?.Data?.Response ?? new List<Schedule>();
            }
            catch
            {
                return new List<Schedule>();
            }
        }

        public async Task<Schedule?> GetScheduleByIdAsync(int id)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var response = await httpClient.GetFromJsonAsync<ApiResponse<Schedule>>($"shows/schedules/{id}");
                return response?.Data?.Response;
            }
            catch
            {
                return null;
            }
        }
    }
}

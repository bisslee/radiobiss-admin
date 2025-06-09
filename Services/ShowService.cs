using AdminRadioBiss.Models;
using System.Net.Http.Json;
using System.Net.Http.Headers;

namespace AdminRadioBiss.Services
{
    public class ShowService : IShowService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IAuthService _authService;

        public ShowService(IHttpClientFactory httpClientFactory, IAuthService authService)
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

        public async Task<List<Show>> GetShowsAsync(string? titleFilter = null, string? speakerFilter = null, DayOfWeek? dayFilter = null, bool? activeFilter = null)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var queryParams = new List<string>();
                
                if (!string.IsNullOrEmpty(titleFilter))
                    queryParams.Add($"title={Uri.EscapeDataString(titleFilter)}");
                
                if (!string.IsNullOrEmpty(speakerFilter))
                    queryParams.Add($"speaker={Uri.EscapeDataString(speakerFilter)}");
                
                if (dayFilter.HasValue)
                    queryParams.Add($"dayOfWeek={dayFilter.Value}");
                
                if (activeFilter.HasValue)
                    queryParams.Add($"active={activeFilter.Value}");

                var query = queryParams.Count > 0 ? "?" + string.Join("&", queryParams) : "";
                var response = await httpClient.GetFromJsonAsync<List<Show>>($"shows{query}");
                return response ?? new List<Show>();
            }
            catch
            {
                return new List<Show>();
            }
        }

        public async Task<Show?> GetShowByIdAsync(int id)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                return await httpClient.GetFromJsonAsync<Show>($"shows/{id}");
            }
            catch
            {
                return null;
            }
        }

        public async Task<ShowComplete?> GetShowCompleteByIdAsync(int id)
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                return await httpClient.GetFromJsonAsync<ShowComplete>($"shows/{id}/complete");
            }
            catch
            {
                return null;
            }
        }

        public async Task<List<Schedule>> GetSchedulesAsync()
        {
            try
            {
                var httpClient = await GetHttpClientAsync();
                var response = await httpClient.GetFromJsonAsync<List<Schedule>>("shows/schedules");
                return response ?? new List<Schedule>();
            }
            catch
            {
                return new List<Schedule>();
            }
        }
    }
}

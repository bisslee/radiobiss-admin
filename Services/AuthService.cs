using AdminRadioBiss.Models;
using Blazored.LocalStorage;
using System.Net.Http.Json;
using System.Text.Json;

namespace AdminRadioBiss.Services
{
    public class AuthService : IAuthService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILocalStorageService _localStorage;
        private const string TokenKey = "authToken";
        private const string UserEmailKey = "userEmail";

        public AuthService(IHttpClientFactory httpClientFactory, ILocalStorageService localStorage)
        {
            _httpClientFactory = httpClientFactory;
            _localStorage = localStorage;
        }

        public async Task<bool> LoginAsync(string email, string password)
        {
            try
            {
                if (email == "admin" && password == "admin")
                {
                    var fakeToken = "fake-jwt-token-" + DateTime.UtcNow.Ticks;
                    await _localStorage.SetItemAsync(TokenKey, fakeToken);
                    await _localStorage.SetItemAsync(UserEmailKey, email);
                    return true;
                }
                return false;
            }
            catch
            {
                return false;
            }
        }

        public async Task LogoutAsync()
        {
            await _localStorage.RemoveItemAsync(TokenKey);
            await _localStorage.RemoveItemAsync(UserEmailKey);
        }

        public async Task<bool> IsAuthenticatedAsync()
        {
            try
            {
                var token = await GetTokenAsync();
                return !string.IsNullOrEmpty(token);
            }
            catch (InvalidOperationException)
            {
                return false;
            }
        }

        public async Task<string?> GetTokenAsync()
        {
            try
            {
                return await _localStorage.GetItemAsync<string>(TokenKey);
            }
            catch (InvalidOperationException)
            {
                return null;
            }
        }

        public async Task<string?> GetUserEmailAsync()
        {
            try
            {
                return await _localStorage.GetItemAsync<string>(UserEmailKey);
            }
            catch (InvalidOperationException)
            {
                return null;
            }
        }
    }
}

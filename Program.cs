using AdminRadioBiss.Components;
using AdminRadioBiss.Services;
using Blazored.LocalStorage;
using Microsoft.AspNetCore.Components.Authorization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorComponents();

builder.Services.AddBlazoredLocalStorage();

builder.Services.AddHttpClient("RadioBissApi", client =>
{
    client.BaseAddress = new Uri("https://api.radiobiss.com.br/api/v1/");
});

builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IBillboardService, BillboardService>();
builder.Services.AddScoped<IShowService, ShowService>();
builder.Services.AddScoped<ICustomerService, CustomerService>();
builder.Services.AddScoped<IScheduleService, ScheduleService>();

builder.Services.AddScoped<AuthenticationStateProvider, CustomAuthStateProvider>();
builder.Services.AddAuthorization();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseStaticFiles();
app.UseAntiforgery();

app.MapRazorComponents<App>();

app.Run();

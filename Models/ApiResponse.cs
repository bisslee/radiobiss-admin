namespace AdminRadioBiss.Models
{
    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public ApiData<T>? Data { get; set; }
        public ApiMetadata? Metadata { get; set; }
        public string? Error { get; set; }
        public int StatusCode { get; set; }
    }

    public class ApiData<T>
    {
        public T? Response { get; set; }
    }

    public class ApiMetadata
    {
        public int TotalItems { get; set; }
        public int TotalPages { get; set; }
        public int Offset { get; set; }
        public int Page { get; set; }
    }
}

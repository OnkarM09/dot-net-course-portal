# Technical Validation Findings Report (Read-Only Audit)

**Scope:** All 30 section pages (`sections/section-01.html` – `sections/section-30.html`)  
**Policy:** **100% Non-Destructive Preservation.** Zero `<pre><code>` snippets, identifiers, braces, language classes, or source quirks were edited. Findings below are logged strictly for reference.

## Summary Counts

| Metric | Count |
|---|---:|
| Total `<pre><code>` blocks audited | 610 |
| Blocks tagged `language-csharp` | 508 |
| Blocks tagged `language-razor` | 63 |
| Blocks tagged `language-json` | 20 |
| Blocks tagged `language-bash` | 19 |
| Brace balance mismatches (`{` vs `}`) in C# blocks | 22 |
| Parenthesis balance mismatches (`(` vs `)`) in C# blocks | 13 |
| Language class mismatches (JSON/TypeScript/Razor tagged `language-csharp`) | 11 |
| Prose trailing punctuation inside `<pre><code>` (e.g. `etc.).`) | 4 |
| Illustrative partial fragments (`// ...` or ellipsis) | 70 |
| Class/controller members shown outside enclosing type wrapper | 73 |

## 1. Language Class Mismatches (Preserved Verbatim)

Non-C# or Razor snippets currently tagged `language-csharp` in source HTML.

| Block | Section | Actual Syntax | Tagged As | First Line |
| --- | --- | --- | --- | --- |
| Sec 02 B#2 | Section 02: Getting Started | JSON configuration | language-csharp | "iisSettings": { |
| Sec 02 B#4 | Section 02: Getting Started | JSON configuration | language-csharp | "iisSettings": { |
| Sec 08 B#18 | Section 08: Razor Views | Razor / CSHTML view | language-csharp | @using ViewsExample.Models |
| Sec 08 B#23 | Section 08: Razor Views | Razor / CSHTML view | language-csharp | @using ViewsExample.Models |
| Sec 08 B#26 | Section 08: Razor Views | Razor / CSHTML view | language-csharp | @model YourProject.Models.Product |
| Sec 10 B#6 | Section 10: Partial Views | Razor / CSHTML view | language-csharp | @model ListModel // Specify the model type |
| Sec 11 B#6 | Section 11: View Components | Razor / CSHTML view | language-csharp | @model PersonGridModel |
| Sec 14 B#18 | Section 14: Configuration | JSON configuration | language-csharp | // appsettings.json |
| Sec 18 B#14 | Section 18: EntityFrameworkCore | Razor / CSHTML view | language-csharp | @model IEnumerable<PersonResponse> |
| Sec 28 B#3 | Section 28: Angular and CORS | TypeScript / Angular service | language-csharp | private apiUrl = 'https://localhost:5001/api/products'; |
| Sec 28 B#4 | Section 28: Angular and CORS | TypeScript / Angular service | language-csharp | constructor(private apiService: ApiService) { } |

## 2. Trailing Prose Punctuation Inside Code Blocks (Preserved Verbatim)

Code fragments retaining adjacent sentence closing punctuation from original extraction.

| Block | Section | Trailing Line |
| --- | --- | --- |
| Sec 07 B#4 | Section 07: Model Binding and Validations | /products/123). |
| Sec 15 B#3 | Section 15: xUnit | [InlineData], etc.). |
| Sec 16 B#1 | Section 16: CRUD Operations | @Html.ValidationMessageFor(). |
| Sec 21 B#10 | Section 21: Filters | return new EmptyResult();). |

## 3. Brace Balance Mismatches (`{` vs `}`)

Often spans split across two consecutive `<pre>` containers (e.g., Sec 06 B#7+B#8, Sec 07 B#19+B#20, Sec 15 B#1+B#2, Sec 19 B#13+B#14, Sec 21 B#6+B#7) or standalone closing `}` fragments.

| Block | Section | { Count | } Count | First Line |
| --- | --- | --- | --- | --- |
| Sec 02 B#4 | Section 02: Getting Started | 7 | 8 | "iisSettings": { |
| Sec 05 B#10 | Section 05: Routing | 1 | 0 | app.UseEndPoints(endpoints => |
| Sec 06 B#7 | Section 06: Controllers & IActionResult | 1 | 0 | // HomeController.cs |
| Sec 06 B#8 | Section 06: Controllers & IActionResult | 1 | 2 | { |
| Sec 07 B#17 | Section 07: Model Binding and Validations | 2 | 3 | // HomeController.cs |
| Sec 07 B#19 | Section 07: Model Binding and Validations | 1 | 0 | public interface IModelBinder |
| Sec 07 B#20 | Section 07: Model Binding and Validations | 0 | 1 | } |
| Sec 09 B#1 | Section 09: Layout Views | 0 | 1 | } |
| Sec 09 B#6 | Section 09: Layout Views | 0 | 1 | } |
| Sec 11 B#1 | Section 11: View Components | 5 | 3 | // GridViewComponent.cs (View Component) |
| Sec 11 B#2 | Section 11: View Components | 0 | 2 | } |
| Sec 11 B#16 | Section 11: View Components | 1 | 2 | return ViewComponent("view component name", new { param1 = value, param2 =  |
| Sec 12 B#15 | Section 12: Dependency Injection | 0 | 1 | }); |
| Sec 15 B#1 | Section 15: xUnit | 2 | 0 | public class CalculatorTests |
| Sec 15 B#2 | Section 15: xUnit | 0 | 2 | } |
| Sec 19 B#13 | Section 19: Unit Testing - Advanced | 3 | 2 | public class PersonsControllerIntegrationTest : IClassFixture<CustomWebAppl |
| Sec 19 B#14 | Section 19: Unit Testing - Advanced | 0 | 1 | } |
| Sec 21 B#4 | Section 21: Filters | 0 | 1 | }); |
| Sec 21 B#6 | Section 21: Filters | 2 | 1 | public class ResponseHeaderActionFilter : IActionFilter, IOrderedFilter |
| Sec 21 B#7 | Section 21: Filters | 1 | 2 | { |
| Sec 28 B#3 | Section 28: Angular and CORS | 2 | 3 | private apiUrl = 'https://localhost:5001/api/products'; |
| Sec 28 B#4 | Section 28: Angular and CORS | 3 | 4 | constructor(private apiService: ApiService) { } |

## 4. Parenthesis Balance Mismatches (`(` vs `)`)

C# blocks where opening `(` and closing `)` counts differ outside strings/comments.

| Block | Section | ( Count | ) Count | First Line |
| --- | --- | --- | --- | --- |
| Sec 04 B#13 | Section 04: Middleware | 2 | 3 | class MiddlewareClassName : IMiddleware |
| Sec 04 B#15 | Section 04: Middleware | 6 | 7 | class MiddlewareClassName |
| Sec 06 B#40 | Section 06: Controllers & IActionResult | 2 | 1 | return new LocalRedirectResult("url"); |
| Sec 06 B#42 | Section 06: Controllers & IActionResult | 2 | 1 | return new RedirectResult("url"); |
| Sec 12 B#3 | Section 12: Dependency Injection | 4 | 2 | // Program.cs (or Startup.cs) |
| Sec 12 B#15 | Section 12: Dependency Injection | 0 | 1 | }); |
| Sec 12 B#18 | Section 12: Dependency Injection | 4 | 2 | builder.Services.Add( |
| Sec 13 B#20 | Section 13: Environments | 3 | 2 | if (app.Environment.IsDevelopment() |
| Sec 15 B#3 | Section 15: xUnit | 0 | 1 | [InlineData], etc.). |
| Sec 20 B#11 | Section 20: Logging | 3 | 4 | builder.Host.UseSerilog(HostBuilderContext context, |
| Sec 21 B#4 | Section 21: Filters | 0 | 1 | }); |
| Sec 21 B#6 | Section 21: Filters | 1 | 0 | public class ResponseHeaderActionFilter : IActionFilter, IOrderedFilter |
| Sec 21 B#10 | Section 21: Filters | 1 | 2 | return new EmptyResult();). |

## 5. Illustrative Partial Fragments (`// ...`)

Snippets omitting implementation details with ellipsis comments.

| Block | Section | First Line |
| --- | --- | --- |
| Sec 04 B#4 | Section 04: Middleware | // Program.cs (or Startup.cs) |
| Sec 04 B#6 | Section 04: Middleware | // ... other middleware ... |
| Sec 04 B#7 | Section 04: Middleware | var builder = WebApplication.CreateBuilder(args); |
| Sec 05 B#3 | Section 05: Routing | // ... (UseRouting and other middleware) ... |
| Sec 05 B#4 | Section 05: Routing | // ... (UseRouting and other middleware) ... |
| Sec 05 B#6 | Section 05: Routing | // ... (in your endpoint configuration) ... |
| Sec 05 B#8 | Section 05: Routing | using Microsoft.Extensions.FileProviders; |
| Sec 06 B#11 | Section 06: Controllers & IActionResult | // HomeController.cs |
| Sec 06 B#15 | Section 06: Controllers & IActionResult | // HomeController.cs |
| Sec 06 B#16 | Section 06: Controllers & IActionResult | // HomeController.cs |
| Sec 07 B#1 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#5 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#9 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#10 | Section 07: Model Binding and Validations | // Person.cs (Model) |
| Sec 07 B#12 | Section 07: Model Binding and Validations | public class MinimumYearValidatorAttribute : ValidationAttribute |
| Sec 07 B#13 | Section 07: Model Binding and Validations | // Person.cs (Model) |
| Sec 07 B#15 | Section 07: Model Binding and Validations | public class Product |
| Sec 07 B#16 | Section 07: Model Binding and Validations | // Person.cs (Model) |
| Sec 07 B#17 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#18 | Section 07: Model Binding and Validations | var builder = WebApplication.CreateBuilder(args); |
| Sec 07 B#21 | Section 07: Model Binding and Validations | // PersonModelBinder.cs |
| Sec 07 B#25 | Section 07: Model Binding and Validations | // Person.cs (Model) |
| Sec 07 B#27 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 08 B#1 | Section 08: Razor Views | // Program.cs |
| Sec 08 B#5 | Section 08: Razor Views | @switch (person.PersonGender) |
| Sec 08 B#8 | Section 08: Razor Views | @using ViewsExample.Models |
| Sec 08 B#11 | Section 08: Razor Views | @{ |
| Sec 08 B#17 | Section 08: Razor Views | // ... |
| Sec 09 B#8 | Section 09: Layout Views | public IActionResult Search(int? productId) |
| Sec 11 B#8 | Section 11: View Components | @{ |
| Sec 11 B#9 | Section 11: View Components | @{ |
| Sec 11 B#10 | Section 11: View Components | @{ |
| Sec 11 B#12 | Section 11: View Components | // HomeController.cs (Controller) |
| Sec 12 B#2 | Section 12: Dependency Injection | // ServiceContracts (Interface) namespace ServiceContracts |
| Sec 12 B#4 | Section 12: Dependency Injection | // HomeController.cs (Controller) |
| Sec 12 B#6 | Section 12: Dependency Injection | // Without DIP |
| Sec 12 B#10 | Section 12: Dependency Injection | public IActionResult Index([FromServices] IUserService userService) |
| Sec 12 B#11 | Section 12: Dependency Injection | public IActionResult MyAction([FromServices] IMyService service) |
| Sec 12 B#13 | Section 12: Dependency Injection | public interface IProductRepository { /* ... */ } |
| Sec 12 B#16 | Section 12: Dependency Injection | // Program.cs |
| Sec 13 B#4 | Section 13: Environments | var builder = WebApplication.CreateBuilder(args); |
| Sec 14 B#2 | Section 14: Configuration | // ... other sources ... |
| Sec 14 B#9 | Section 14: Configuration | public class EmailService : IEmailService |
| Sec 14 B#10 | Section 14: Configuration | // MyOptions.cs |
| Sec 14 B#13 | Section 14: Configuration | // InventoryOptions.cs |
| Sec 14 B#16 | Section 14: Configuration | public class EmailService : IEmailService |
| Sec 14 B#30 | Section 14: Configuration | var builder = WebApplication.CreateBuilder(args); |
| Sec 14 B#32 | Section 14: Configuration | // CustomSettings.cs (Options Class) |
| Sec 15 B#6 | Section 15: xUnit | // CountriesServiceTest.cs |
| Sec 18 B#7 | Section 18: EntityFrameworkCore | // PersonsDbContext.cs |
| Sec 18 B#8 | Section 18: EntityFrameworkCore | // PersonsDbContext.cs |
| Sec 19 B#6 | Section 19: Unit Testing - Advanced | public class PersonControllerTests |
| Sec 20 B#3 | Section 20: Logging | if (builder.Environment.IsDevelopment()) |
| Sec 20 B#4 | Section 20: Logging | // Program.cs |
| Sec 21 B#2 | Section 21: Filters | // PersonsController.cs |
| Sec 21 B#5 | Section 21: Filters | // ... |
| Sec 21 B#6 | Section 21: Filters | public class ResponseHeaderActionFilter : IActionFilter, IOrderedFilter |
| Sec 21 B#7 | Section 21: Filters | { |
| Sec 21 B#8 | Section 21: Filters | [Route("[controller]")] |
| Sec 21 B#9 | Section 21: Filters | // PersonCreateAndEditPostActionFilter.cs (Async Action Filter) |
| Sec 21 B#12 | Section 21: Filters | // PersonsController.cs (HttpPost Edit action) |
| Sec 21 B#14 | Section 21: Filters | // PersonAlwaysRunResultFilter.cs |
| Sec 21 B#15 | Section 21: Filters | // In your controller |
| Sec 21 B#16 | Section 21: Filters | public class MyActionFilterAttribute : Attribute, IActionFilter |
| Sec 21 B#17 | Section 21: Filters | [Route("[action]")] |
| Sec 22 B#2 | Section 22: Error Handling | // ... (other configuration) ... |
| Sec 23 B#1 | Section 23: SOLID Principles | // SRP (Single Responsibility Principle) |
| Sec 24 B#1 | Section 24: Clean Architecture | // Domain Layer (Core) |
| Sec 25 B#1 | Section 25: Identity and Authorization | ApplicationUser user = new ApplicationUser() { /* ... */ }; |
| Sec 25 B#3 | Section 25: Identity and Authorization | if (await _userManager.IsInRoleAsync(user, "Admin")) { /* ... */ } |

## 6. Members Shown Without Enclosing Type Wrapper

Standalone methods/actions/fields shown directly for brevity.

| Block | Section | First Line |
| --- | --- | --- |
| Sec 06 B#4 | Section 06: Controllers & IActionResult | // HomeController.cs (modified) |
| Sec 06 B#7 | Section 06: Controllers & IActionResult | // HomeController.cs |
| Sec 06 B#10 | Section 06: Controllers & IActionResult | // HomeController.cs |
| Sec 06 B#11 | Section 06: Controllers & IActionResult | // HomeController.cs |
| Sec 06 B#15 | Section 06: Controllers & IActionResult | // HomeController.cs |
| Sec 06 B#16 | Section 06: Controllers & IActionResult | // HomeController.cs |
| Sec 07 B#1 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#2 | Section 07: Model Binding and Validations | // StoreController.cs |
| Sec 07 B#3 | Section 07: Model Binding and Validations | public IActionResult Index([FromQuery] int page) { ... } |
| Sec 07 B#4 | Section 07: Model Binding and Validations | [Route("products/{id}")] |
| Sec 07 B#5 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#9 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#14 | Section 07: Model Binding and Validations | [HttpPost] |
| Sec 07 B#17 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#27 | Section 07: Model Binding and Validations | // HomeController.cs |
| Sec 07 B#28 | Section 07: Model Binding and Validations | [FromQuery] |
| Sec 07 B#35 | Section 07: Model Binding and Validations | //enables the input formatters to read data from request body (as JSON or X |
| Sec 08 B#1 | Section 08: Razor Views | // Program.cs |
| Sec 08 B#17 | Section 08: Razor Views | // ... |
| Sec 08 B#29 | Section 08: Razor Views | // HomeController.cs |
| Sec 09 B#8 | Section 09: Layout Views | public IActionResult Search(int? productId) |
| Sec 10 B#13 | Section 10: Partial Views | [Route("programming-languages")] |
| Sec 11 B#12 | Section 11: View Components | // HomeController.cs (Controller) |
| Sec 11 B#13 | Section 11: View Components | // ViewComponent |
| Sec 12 B#10 | Section 12: Dependency Injection | public IActionResult Index([FromServices] IUserService userService) |
| Sec 12 B#11 | Section 12: Dependency Injection | public IActionResult MyAction([FromServices] IMyService service) |
| Sec 15 B#7 | Section 15: xUnit | public CountryResponse AddCountry(CountryAddRequest? countryAddRequest) |
| Sec 15 B#8 | Section 15: xUnit | public List<CountryResponse> GetAllCountries() |
| Sec 15 B#10 | Section 15: xUnit | public PersonResponse AddPerson(PersonAddRequest? personAddRequest) |
| Sec 15 B#11 | Section 15: xUnit | public PersonResponse GetPersonByPersonID(Guid? personID) |
| Sec 15 B#12 | Section 15: xUnit | public List<PersonResponse> GetAllPersons() |
| Sec 15 B#13 | Section 15: xUnit | public List<PersonResponse> GetFilteredPersons(string searchBy, string? sea |
| Sec 15 B#14 | Section 15: xUnit | public List<PersonResponse> GetSortedPersons(List<PersonResponse> allPerson |
| Sec 15 B#15 | Section 15: xUnit | public PersonResponse UpdatePerson(PersonUpdateRequest? personUpdateRequest |
| Sec 15 B#16 | Section 15: xUnit | public bool DeletePerson(Guid? personID) |
| Sec 18 B#8 | Section 18: EntityFrameworkCore | // PersonsDbContext.cs |
| Sec 18 B#13 | Section 18: EntityFrameworkCore | [Route("PersonsPDF")] |
| Sec 18 B#16 | Section 18: EntityFrameworkCore | [Route("PersonsCSV")] |
| Sec 21 B#5 | Section 21: Filters | // ... |
| Sec 21 B#12 | Section 21: Filters | // PersonsController.cs (HttpPost Edit action) |
| Sec 21 B#14 | Section 21: Filters | // PersonAlwaysRunResultFilter.cs |
| Sec 21 B#15 | Section 21: Filters | // In your controller |
| Sec 21 B#17 | Section 21: Filters | [Route("[action]")] |
| Sec 21 B#34 | Section 21: Filters | [SkipFilter] |
| Sec 21 B#36 | Section 21: Filters | //can supply arguments to filter |
| Sec 21 B#37 | Section 21: Filters | //can't supply arguments to filter |
| Sec 21 B#47 | Section 21: Filters | { |
| Sec 26 B#6 | Section 26: Web API | [HttpGet("search/{name}")] |
| Sec 26 B#7 | Section 26: Web API | // Bind id from the route and search from the query string |
| Sec 26 B#9 | Section 26: Web API | [HttpPost] |
| Sec 26 B#17 | Section 26: Web API | [HttpGet] |
| Sec 26 B#18 | Section 26: Web API | public IActionResult Index() |
| Sec 26 B#20 | Section 26: Web API | public IActionResult SaveProduct(Product product) |
| Sec 26 B#28 | Section 26: Web API | [HttpPost] |
| Sec 26 B#29 | Section 26: Web API | [HttpGet] |
| Sec 26 B#30 | Section 26: Web API | [HttpGet("{id}")] |
| Sec 26 B#31 | Section 26: Web API | [HttpPut("{id}")] |
| Sec 26 B#32 | Section 26: Web API | [HttpDelete("{id}")] |
| Sec 26 B#35 | Section 26: Web API | [HttpPost] |
| Sec 26 B#36 | Section 26: Web API | [HttpGet("{id}")] |
| Sec 26 B#37 | Section 26: Web API | [HttpGet] |
| Sec 26 B#38 | Section 26: Web API | [HttpGet("{id}")] |
| Sec 26 B#39 | Section 26: Web API | [HttpGet("{id}")] |
| Sec 26 B#40 | Section 26: Web API | [HttpGet("{id}")] |
| Sec 26 B#41 | Section 26: Web API | [HttpDelete("{id}")] |
| Sec 26 B#43 | Section 26: Web API | [HttpGet("download/{fileName}")] |
| Sec 27 B#2 | Section 27: Swagger | public void ConfigureServices(IServiceCollection services) |
| Sec 27 B#3 | Section 27: Swagger | public void Configure(IApplicationBuilder app, IWebHostEnvironment env) |
| Sec 29 B#3 | Section 29: JWT with Web API | using System; |
| Sec 29 B#4 | Section 29: JWT with Web API | public ClaimsPrincipal ValidateJwtToken(string token, string secretKey) |
| Sec 29 B#12 | Section 29: JWT with Web API | private string GenerateRefreshToken() |
| Sec 29 B#13 | Section 29: JWT with Web API | [HttpPost("login")] |
| Sec 29 B#14 | Section 29: JWT with Web API | [HttpPost("refresh-token")] |


# API Documentation

Base URL: `http://localhost:8080/api` (local) — replace with your deployed backend URL + `/api`.

Interactive docs are also available at `/swagger-ui.html` and `/v3/api-docs` on any running
backend instance.

All endpoints except `POST /auth/register`, `POST /auth/login`, `/swagger-ui/**`, `/v3/api-docs/**`, and
`/actuator/health` require an `Authorization: Bearer <token>` header.

Every response is wrapped as:
```json
{ "success": true, "message": "...", "data": { }, "timestamp": "..." }
```
Errors follow:
```json
{ "timestamp": "...", "status": 400, "error": "Bad Request", "message": "...", "path": "...", "fieldErrors": { } }
```

---

## Authentication

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create a new account with `{ fullName, email, password, confirmPassword }` — always assigned role `USER`; ADMIN cannot be self-assigned |
| POST | `/auth/login` | Authenticate with `{ email, password }`, returns a JWT |
| GET | `/auth/me` | Get the current user's profile |
| PUT | `/auth/profile` | Update `{ fullName }` |
| PUT | `/auth/change-password` | Change password with `{ currentPassword, newPassword }` |

## Resumes

| Method | Path | Description |
|---|---|---|
| POST | `/resumes/upload` | Multipart upload, field name `files` (repeatable) |
| GET | `/resumes?skill=&name=&page=&size=` | Paginated search by skill/candidate name |
| GET | `/resumes/{id}` | Get one resume's parsed details |
| GET | `/resumes/{id}/file` | Stream the original PDF (inline) |
| DELETE | `/resumes/{id}` | Delete a resume and its stored file |

## Job Descriptions

| Method | Path | Description |
|---|---|---|
| POST | `/job-descriptions` | Create a job description |
| PUT | `/job-descriptions/{id}` | Update a job description |
| GET | `/job-descriptions` | List all active job descriptions (unpaginated) |
| GET | `/job-descriptions/search?search=&page=&size=` | Paginated search by title/company |
| GET | `/job-descriptions/{id}` | Get a single job description |
| DELETE | `/job-descriptions/{id}` | Soft-delete (deactivate) a job description |

## AI Analysis

| Method | Path | Description |
|---|---|---|
| POST | `/analysis/run?resumeId=&jobDescriptionId=` | Run/re-run AI analysis for one resume vs one JD |
| POST | `/analysis/run-batch?jobDescriptionId=` | Body: array of resume IDs; analyzes all of them |
| GET | `/analysis?jobDescriptionId=&minScore=&recommendation=&page=&size=` | Paginated, sorted by match score desc |
| GET | `/analysis/{id}` | Get one analysis result |
| PATCH | `/analysis/{id}/recommendation?recommendation=` | Manually override SHORTLIST / REVIEW / REJECT |

## Dashboard & Reports

| Method | Path | Description |
|---|---|---|
| GET | `/dashboard/stats` | Total resumes, shortlisted/rejected/review counts, average score |
| GET | `/reports/analysis/{analysisId}` | Download a PDF report for one analysis result |

## Settings

| Method | Path | Description |
|---|---|---|
| GET | `/settings/ai-status` | `{ provider, model, configured }` — never returns the API key |

---

## Notes

- Pagination follows Spring Data's `Page<T>` shape: `content`, `totalElements`, `totalPages`,
  `number`, `size`.
- `AnalysisResult.matchScore` is only meaningful per resume-per-job-description pair; there is no
  single "the" score for a resume outside of a JD context.
- File uploads are capped at 15MB per file (`spring.servlet.multipart.max-file-size`).

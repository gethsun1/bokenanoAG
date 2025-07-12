# API Documentation - BOKE NANO AG Platform

This document provides comprehensive API documentation for the BOKE NANO AG building inspection platform.

## 🔗 Base URLs

- **Supabase API**: `https://your-project-ref.supabase.co/rest/v1`
- **Edge Functions**: `https://your-project-ref.supabase.co/functions/v1`
- **Storage**: `https://your-project-ref.supabase.co/storage/v1`

## 🔐 Authentication

All API requests require authentication using Supabase JWT tokens.

### Headers
```http
Authorization: Bearer <jwt_token>
apikey: <supabase_anon_key>
Content-Type: application/json
```

### Getting JWT Token
```javascript
const { data: { session } } = await supabase.auth.getSession()
const token = session?.access_token
```

## 📊 Database API

### Projects

#### Get All Projects (Admin)
```http
GET /projects?admin_id=eq.{admin_id}
```

**Response:**
```json
[
  {
    "id": "uuid",
    "project_number": "BN-2024-001",
    "name": "Luxury Hotel Zurich",
    "client_name": "Hotel Zurich AG",
    "client_email": "manager@hotelzurich.ch",
    "street_address": "Bahnhofstrasse 15",
    "zip_code": "8001",
    "city": "Zurich",
    "building_type": "renovation",
    "status": "active",
    "budget": 8500.00,
    "created_at": "2024-01-15T10:00:00Z"
  }
]
```

#### Create Project
```http
POST /projects
```

**Request Body:**
```json
{
  "name": "Office Building Inspection",
  "client_name": "ABC Company",
  "client_email": "contact@abc.com",
  "street_address": "Main Street 123",
  "zip_code": "8001",
  "city": "Zurich",
  "building_type": "new",
  "admin_id": "admin_uuid"
}
```

#### Get Project with Reports
```http
GET /projects?id=eq.{project_id}&select=*,reports(*,sections:report_sections(*,photos:annotated_photos(*)))
```

### Reports

#### Get Reports for Project
```http
GET /reports?project_id=eq.{project_id}
```

#### Create Report
```http
POST /reports
```

**Request Body:**
```json
{
  "project_id": "project_uuid",
  "title": "Initial Inspection Report",
  "inspection_date": "2024-01-15",
  "status": "draft"
}
```

#### Update Report Status
```http
PATCH /reports?id=eq.{report_id}
```

**Request Body:**
```json
{
  "status": "finalized",
  "finalized_at": "2024-01-15T15:30:00Z"
}
```

### Report Sections

#### Add Section to Report
```http
POST /report_sections
```

**Request Body:**
```json
{
  "report_id": "report_uuid",
  "section_order": 1,
  "wohnung": "OFFICE-A",
  "haus": "Building 1",
  "fotoreihe": "9246-9286",
  "datum": "2024-01-15",
  "feststellungen": "Observation text...",
  "bewertung": "Evaluation text..."
}
```

#### Update Section
```http
PATCH /report_sections?id=eq.{section_id}
```

### Photos

#### Upload Photo
```http
POST /storage/v1/object/photos/{file_path}
Content-Type: multipart/form-data
```

#### Add Photo Record
```http
POST /annotated_photos
```

**Request Body:**
```json
{
  "section_id": "section_uuid",
  "original_url": "https://storage-url/photo.jpg",
  "annotations": [],
  "caption": "Photo description"
}
```

### Transport Claims

#### Create Transport Claim
```http
POST /transport_claims
```

**Request Body:**
```json
{
  "project_id": "project_uuid",
  "start_address": "Nelkenstrasse 2, Sarnen",
  "end_address": "Bahnhofstrasse 15, Zurich",
  "distance_km": 45.5,
  "rate_per_km": 5.00,
  "total_cost": 455.00
}
```

### Client Comments

#### Add Comment
```http
POST /client_comments
```

**Request Body:**
```json
{
  "report_id": "report_uuid",
  "section_id": "section_uuid",
  "client_id": "client_uuid",
  "comment": "This area needs attention..."
}
```

## ⚡ Edge Functions

### Invite Client

#### Endpoint
```http
POST /functions/v1/invite-client
```

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "company": "ABC Corp",
  "projectId": "project_uuid"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Client invited successfully",
  "clientId": "client_uuid",
  "credentials": {
    "email": "john@example.com",
    "password": "generated_password"
  }
}
```

### Generate Report PDF

#### Endpoint
```http
POST /functions/v1/generate-report-pdf
```

**Request Body:**
```json
{
  "reportId": "report_uuid",
  "language": "de"
}
```

**Response:**
```json
{
  "success": true,
  "pdfUrl": "https://storage-url/report.pdf",
  "fileName": "report-BN-2024-001-de.pdf"
}
```

## 🔍 Query Parameters

### Filtering
```http
GET /projects?status=eq.active
GET /reports?created_at=gte.2024-01-01
```

### Ordering
```http
GET /projects?order=created_at.desc
```

### Limiting
```http
GET /reports?limit=10&offset=20
```

### Selecting Columns
```http
GET /projects?select=id,name,status
```

### Joining Tables
```http
GET /projects?select=*,reports(*)
```

## 📝 RLS Policies

### Admin Policies
- Can access all data
- Can create, read, update, delete all records

### Client Policies
- Can only access their assigned projects
- Can read reports for their projects
- Can add comments to reports
- Cannot modify project or report data

## 🚨 Error Handling

### Common Error Responses

#### 401 Unauthorized
```json
{
  "code": "401",
  "message": "JWT expired",
  "details": "The JWT token has expired"
}
```

#### 403 Forbidden
```json
{
  "code": "403",
  "message": "Insufficient privileges",
  "details": "Row level security policy violation"
}
```

#### 404 Not Found
```json
{
  "code": "PGRST116",
  "message": "The result contains 0 rows",
  "details": "No rows found"
}
```

#### 422 Unprocessable Entity
```json
{
  "code": "23505",
  "message": "duplicate key value violates unique constraint",
  "details": "Key (email)=(test@example.com) already exists"
}
```

## 📊 Rate Limits

- **Database API**: 1000 requests per minute per user
- **Edge Functions**: 500 requests per minute per user
- **Storage API**: 200 requests per minute per user

## 🔧 SDK Usage Examples

### JavaScript/TypeScript

#### Initialize Client
```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://your-project-ref.supabase.co',
  'your-anon-key'
)
```

#### Create Project
```typescript
const { data, error } = await supabase
  .from('projects')
  .insert({
    name: 'New Project',
    client_name: 'Client Name',
    client_email: 'client@example.com',
    street_address: 'Address',
    zip_code: '8001',
    city: 'Zurich',
    building_type: 'new',
    admin_id: adminId
  })
  .select()
  .single()
```

#### Get Project with Reports
```typescript
const { data, error } = await supabase
  .from('projects')
  .select(`
    *,
    reports:reports(
      *,
      sections:report_sections(
        *,
        photos:annotated_photos(*)
      )
    )
  `)
  .eq('id', projectId)
  .single()
```

#### Upload Photo
```typescript
const { data, error } = await supabase.storage
  .from('photos')
  .upload(`${sectionId}/${fileName}`, file)
```

#### Call Edge Function
```typescript
const { data, error } = await supabase.functions.invoke('invite-client', {
  body: {
    fullName: 'John Doe',
    email: 'john@example.com',
    projectId: 'project-uuid'
  }
})
```

## 🔄 Real-time Subscriptions

### Listen to Project Changes
```typescript
const subscription = supabase
  .channel('projects')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'projects',
    filter: `admin_id=eq.${adminId}`
  }, (payload) => {
    console.log('Project changed:', payload)
  })
  .subscribe()
```

### Listen to New Comments
```typescript
const subscription = supabase
  .channel('comments')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'client_comments'
  }, (payload) => {
    console.log('New comment:', payload.new)
  })
  .subscribe()
```

## 🧪 Testing

### Test Authentication
```bash
curl -X GET \
  'https://your-project-ref.supabase.co/rest/v1/projects' \
  -H 'Authorization: Bearer <jwt_token>' \
  -H 'apikey: <anon_key>'
```

### Test Edge Function
```bash
curl -X POST \
  'https://your-project-ref.supabase.co/functions/v1/invite-client' \
  -H 'Authorization: Bearer <jwt_token>' \
  -H 'Content-Type: application/json' \
  -d '{"fullName":"Test User","email":"test@example.com","projectId":"uuid"}'
```

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgREST API Reference](https://postgrest.org/en/stable/api.html)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)

---

**API Documentation v1.0 - BOKE NANO AG Platform**
-- 1. Create the user with a secure password
CREATE USER app_central_pgsa WITH PASSWORD 'app_central_pgsa';

-- 2. Elevate to Superuser status (Full access to everything)
ALTER USER app_central_pgsa WITH SUPERUSER;

-- 3. Formally set them as the owner of the specific DB
ALTER DATABASE appcentraldb OWNER TO app_central_pgsa;

commit;

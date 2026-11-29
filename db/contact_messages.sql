-- Run once against your SQL Server database (SSMS, Azure Data Studio, or sqlcmd).
-- The contact form writes one row per message; there is no public read endpoint.

IF OBJECT_ID(N'dbo.contact_messages', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.contact_messages (
    id          BIGINT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_contact_messages PRIMARY KEY,
    name        NVARCHAR(100)  NOT NULL,
    email       NVARCHAR(254)  NOT NULL,
    message     NVARCHAR(5000) NOT NULL,
    status      NVARCHAR(20)   NOT NULL CONSTRAINT DF_contact_messages_status DEFAULT N'new',
    ip_hash     CHAR(32)       NOT NULL,  -- salted SHA-256 prefix, never the raw IP address
    user_agent  NVARCHAR(300)  NULL,
    created_at  DATETIME2(0)   NOT NULL CONSTRAINT DF_contact_messages_created DEFAULT SYSUTCDATETIME()
  );

  -- Used by the shared rate limit (messages per visitor in the last 10 minutes).
  CREATE INDEX IX_contact_messages_ip_created ON dbo.contact_messages (ip_hash, created_at);
END
GO

-- Least privilege: give the website's login INSERT and SELECT on this one table, nothing else.
-- (Replace [portfolio_web] with the SQL login/user you created for the site.)
-- GRANT INSERT, SELECT ON dbo.contact_messages TO [portfolio_web];

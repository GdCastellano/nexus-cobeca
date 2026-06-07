-- 0001_extensions.sql — extensiones base
create extension if not exists pgcrypto;   -- gen_random_uuid()
create extension if not exists vector;     -- pgvector para RAG (real-ready)

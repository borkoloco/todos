-- La tabla de todos. Se puede correr varias veces sin romper nada.
create table if not exists todos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- Notas o detalles de cada todo (opcional). Se agrega aparte para las bases que ya tenían la tabla.
alter table todos add column if not exists notes text not null default '';

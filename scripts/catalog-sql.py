"""
Gera a migration do catálogo real a partir de src/content/photos.ts.
  python3 scripts/catalog-sql.py > supabase/migrations/<ts>_catalogo_suites_sete_mares.sql
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "src/content/photos.ts").read_text()
start = src.index("{", src.index("photosBySlug"))
data = json.loads(src[start:src.rindex(";")])

# Capa de cada acomodação (posição na pasta, começando em 1): fotos com a cama em destaque
COVERS = {"guaiuba": 1, "asturias": 3, "enseada": 2, "suite-1": 5, "suite-2": 6, "suite-3": 4, "suite-6": 3, "suite-9": 3}

# slug, nome, unidade, capacidade, diária (ESTIMATIVA), camas, destaque, descrição
ROOMS = [
    ("guaiuba", "Casa Guaiuba", "Guaiuba", 4, 400, "[Confirmar camas]", "Cozinha equipada",
     "Casa com suíte, cozinha equipada (geladeira e micro-ondas) e área externa colorida — espaço de sobra para a família."),
    ("enseada", "Casa Enseada", "Enseada", 4, 400, "1 casal + 1 beliche", "Ideal para famílias",
     "Casa com suíte de parede amarela, cama de casal e beliche: boa para famílias pequenas."),
    ("asturias", "Casa Asturias", "Asturias", 2, 300, "1 cama de casal", "Rede para descansar",
     "Casa para casal, com rede e cadeira de vime para relaxar depois da praia."),
    ("suite-1", "Suíte 1", "1", 2, 250, "1 cama de casal", None, "Suíte de casal com TV, frigobar e decoração de praia."),
    ("suite-3", "Suíte 3", "3", 2, 250, "1 cama de casal", None, "Suíte de casal clara e aconchegante, com TV e frigobar."),
    ("suite-2", "Suíte 2", "2", 4, 350, "1 casal + 1 beliche", None, "Suíte familiar com cama de casal e beliche, TV e frigobar."),
    ("suite-6", "Suíte 6", "6", 4, 350, "1 casal + 1 beliche", None, "Suíte familiar com cama de casal e beliche, TV e frigobar."),
    ("suite-9", "Suíte 9", "9", 4, 350, "1 casal + 1 beliche", "Pia de apoio", "Suíte familiar com beliche e bancada com pia."),
]


def q(v):
    return "null" if v is None else "'" + str(v).replace("'", "''") + "'"


def photos(slug):
    ph = [p["src"] for p in data[slug]]
    c = COVERS[slug] - 1
    ordered = [ph[c]] + ph[:c] + ph[c + 1:]
    return "'{" + ",".join(f'"{p}"' for p in ordered) + "}'"


types = ",\n".join(
    f"  ({q(s)}, {q(n)}, {q(desc)}, {cap}, {price}, {q(beds)}, {q(hl)}, {i + 1}, {photos(s)})"
    for i, (s, n, u, cap, price, beds, hl, desc) in enumerate(ROOMS)
)
units = ",\n".join(f"  ({q(u)}, (select id from public.room_types where slug = {q(s)}))" for s, n, u, *_ in ROOMS)

print(f"""-- =============================================================================
-- Catálogo real da Suítes Sete Mares (Guarujá – SP)
-- 8 acomodações (pastas do Drive da pousada), 1 unidade cada.
-- Capacidade e diárias são ESTIMATIVAS iniciais (diária do Google ≈ R$ 256):
-- ajuste pelo painel em Quartos → Tipos de quarto.
-- Gerado por scripts/catalog-sql.py; fotos de scripts/import-photos.py (a 1ª é a capa).
-- =============================================================================

-- O catálogo de exemplo só sai se não houver reservas ligadas a ele
do $$
begin
  if exists (select 1 from public.reservations) then
    raise exception 'Há reservas no banco: o catálogo de exemplo não pode ser removido automaticamente';
  end if;
end $$;

delete from public.rooms;
delete from public.room_types;

insert into public.room_types (slug, name, description, capacity, base_price, beds, highlight, sort_order, photos) values
{types};

insert into public.rooms (number, room_type_id) values
{units};

-- Cupom de lua de mel passa a valer para as acomodações de casal
update public.coupons
set room_type_slugs = '{{asturias,suite-1,suite-3}}',
    rule_message = 'Cupom válido para as acomodações de casal',
    description = '15% nas acomodações de casal'
where code = 'LUADEMEL';

update public.packages
set period_label = 'Qualquer data · acomodações de casal',
    description = '[Descreva o pacote para casais]'
where slug = 'lua-de-mel';""")

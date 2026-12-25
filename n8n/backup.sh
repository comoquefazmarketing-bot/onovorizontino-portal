#!/bin/sh
# Uma cópia por dia. Ao ligar o PC, faz a do dia se ainda não existir. Só vale o arquivo que terminou inteiro.
# Espera o n8n ter workflows: na primeira subida o banco ainda está vazio e a cópia não serviria para nada.
while true; do
  [ "$(psql -tA -d n8n -c 'SELECT count(*) > 0 FROM workflow_entity' 2>/dev/null)" = t ] || { sleep 60; continue; }
  dia=$(date +%F)
  for banco in n8n rede; do
    f="/backups/$banco-$dia.dump"
    if [ ! -s "$f" ]; then
      if pg_dump -Fc -d "$banco" -f "$f.parcial" && pg_restore -l "$f.parcial" > /dev/null; then
        mv "$f.parcial" "$f" && echo "backup ok: $f"
        psql -q -d rede -c "INSERT INTO batimentos (agente) VALUES ('backup') ON CONFLICT (agente) DO UPDATE SET em = now()"
      else rm -f "$f.parcial"; echo "backup FALHOU: $banco"; fi
    fi
  done
  find /backups -name '*.dump' -mtime +14 -delete
  sleep 1800
done

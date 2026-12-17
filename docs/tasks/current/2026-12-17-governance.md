# Harness 2.2.0 — PR #13

Template standalone, sem alterações em projetos consumidores. Referência: Engineering Governance 1.1.0.

## Critérios e sequência
1. Corrigir a auditoria de dependências sem exceções. Atualizar package.json da raiz, apps/web,
   apps/api e packages/{contracts,database}, pnpm-workspace.yaml e pnpm-lock.yaml.
   Verificar instalação congelada, configuração da API e contrato de saúde após a mudança do Zod.
2. Alinhar AGENTS.md, README.md, project-context/README.md e docs/architecture/ENGINEERING_GOVERNANCE.md
   ao catálogo. Comparar o snapshot com Software Development OS 0.3.0 e testar planos sintéticos
   válidos, incompletos e de versão anterior em tools/governance-gate.test.mjs.
3. Executar pnpm verify e revisar o CI do PR antes do merge. Confirmar o CI de main e a release.
   Não usar dados de teste como evidências de um produto real.

## Compatibilidade
Manter somente versões aprovadas em consumidores existentes. Para rollback do template,
usar a release anterior e restaurar os manifestos e lockfile em conjunto.

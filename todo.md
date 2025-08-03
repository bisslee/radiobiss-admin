# TODO - RadioBiss Admin

## ✅ Concluído

- [x] Criar dashboard com estatísticas
- [x] Implementar CRUD de categorias
- [x] Implementar CRUD de artigos
- [x] Integração com API real do RadioBiss
- [x] Adicionar filtros e paginação
- [x] Integrar imagens das categorias do RadioBiss
- [x] Configurar API local para desenvolvimento (Docker)
- [x] Remover dados mock - usar apenas API real

## 🔄 Em Andamento

- [ ] Testes da API local
- [ ] Validação de formulários
- [ ] Melhorias de UX/UI

## 📋 Próximos Passos

- [ ] Implementar upload de imagens
- [ ] Adicionar autenticação JWT
- [ ] Implementar cache de dados
- [ ] Adicionar notificações toast
- [ ] Implementar busca avançada
- [ ] Adicionar exportação de dados
- [ ] Implementar logs de auditoria
- [ ] Adicionar testes unitários
- [ ] Configurar CI/CD

## 🐛 Bugs Conhecidos

- [ ] Erro de linter no dashboard (formatDate)
- [ ] Botões sem title attribute

## 📝 Notas Técnicas

### API Configuration
- **Desenvolvimento**: `http://localhost:5000/api/v1` (Docker)
- **Produção**: `https://api.radiobiss.com.br/api/v1`
- **Dados**: Apenas API real - sem fallback para mock

### Imagens das Categorias
- **Thumbnail**: `https://radiobiss.com.br/img/news/p-[logo]-thumb.png`
- **Completa**: `https://radiobiss.com.br/img/news/p-[logo].png`
- **Logos**: musica, esporte, cinema, variedades, politica

### Endpoints da API Local
- **Categories**: `GET/POST/PUT/DELETE /article-categories`
- **Articles**: `GET/POST/PUT/DELETE /articles`
- **Authors**: `GET /authors`
- **Social Media**: `GET /social-media-types`


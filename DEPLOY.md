# Publicação

Cada push na branch `main` publica o site na VPS local, na porta 30091:

1. O Jenkins (job `bemprospectado`) percebe o código novo em até 5 minutos.
2. Gera a imagem com o `Dockerfile` (build do Angular e Nginx).
3. Leva a imagem para o k3s e aplica o `k8s/bemprospectado.yaml` no namespace `projetos`, com 1 pod.
4. Se a versão nova não subir, volta para a anterior.

O acesso à tela de construção fica no segredo `bemprospectado-portao`, no namespace `projetos`, com o arquivo `obra.htpasswd` (senha em bcrypt). Ele não está no Git, e o pod só sobe com ele criado.

Ainda não há domínio. Quando houver, falta criar o Ingress e o túnel da Cloudflare.

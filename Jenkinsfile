pipeline {
  agent any
  options { timestamps(); disableConcurrentBuilds(); timeout(time: 40, unit: 'MINUTES'); buildDiscarder(logRotator(numToKeepStr: '20')) }
  environment { IMAGEM = "docker.io/library/bemprospectado:${BUILD_NUMBER}" }
  stages {
    stage('Gerar imagem') { steps { sh 'docker build --cgroup-parent builds.slice --build-arg PUBLICACAO="$BUILD_NUMBER" -t "$IMAGEM" .' } }
    stage('Levar ao k3s') { steps { sh 'docker save "$IMAGEM" | sudo -n /usr/local/sbin/k3s-importar-imagem' } }
    stage('Publicar') {
      steps {
        sh '''sed "s/__VERSAO__/$BUILD_NUMBER/" k8s/bemprospectado.yaml | kubectl apply -f -
kubectl -n projetos rollout status deploy/bemprospectado --timeout=600s || { kubectl -n projetos rollout undo deploy/bemprospectado; exit 1; }'''
      }
    }
    stage('Testar') {
      steps {
        sh '''for r in / /funil /dados/leads.json; do curl -fsS --retry 5 --retry-all-errors "http://127.0.0.1:30091$r" | grep -q "class=.roda" || exit 1; done
[ "$(curl -s -o /dev/null -w "%{http_code}" -X POST -u ninguem:errada http://127.0.0.1:30091/portao)" = 403 ] || exit 1
echo "Site no ar, e fechado para quem não entrou"'''
      }
    }
  }
}

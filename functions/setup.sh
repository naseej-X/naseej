#!/usr/bin/env bash
# يركّب خدمة التذكيرات في مشروع مستقل، ويعطيها إذن قراءة التذكيرات من مشروع نسيج. يشتغل من Google Cloud Shell، ولا يضر تشغيله أكثر من مرة.
# مشروع نسيج (الدخول والبيانات) يبقى على الخطة المجانية وبلا فوترة، فأي مشكلة في الدفع توقف التذكيرات وحدها.
set -euo pipefail
DATA=nacej-6ed23
PROJECT=nacej-remind-6ed23
REGION=europe-west1
NAME=naseej-remind
RUN_SA="$NAME@$PROJECT.iam.gserviceaccount.com"
BUILD_SA="naseej-build@$PROJECT.iam.gserviceaccount.com"
SECRET=naseej-push-keys
cd "$(dirname "$0")"

say() { printf '\n\033[1m%s\033[0m\n' "$1"; }
stop() { printf '\n\033[31m%s\033[0m\n' "$1"; exit 1; }
# الصلاحيات الجديدة تأخذ وقتاً قبل أن تعمل
again() { local i; for i in 1 2 3 4 5; do if "$@"; then return 0; fi; echo "محاولة أخرى بعد 20 ثانية ($i من 5)"; sleep 20; done; return 1; }

say "1/7 التأكد من المشروع"
gcloud projects describe "$DATA" --format='value(projectId)' >/dev/null || stop "هذا الحساب ما يقدر يوصل لمشروع نسيج. ادخل بالحساب اللي سويت فيه Firebase."
gcloud projects describe "$PROJECT" >/dev/null 2>&1 || gcloud projects create "$PROJECT" --name="Naseej reminders" --quiet
gcloud config set project "$PROJECT" --quiet
if [ "$(gcloud billing projects describe "$PROJECT" --format='value(billingEnabled)' 2>/dev/null)" != "True" ]; then
  LIST="$(gcloud billing accounts list --filter=open=true --format='value(name.basename())')"
  [ -n "$LIST" ] || stop "ما فيه حساب فوترة مفعّل. كمّل بيانات البطاقة ثم شغّل الأمر مرة ثانية."
  [ "$(echo "$LIST" | wc -l)" = 1 ] || [ -n "${BILLING:-}" ] || stop "عندك أكثر من حساب فوترة. صوّر الشاشة وأرسلها لكلود: $(echo $LIST)"
  gcloud billing projects link "$PROJECT" --billing-account="${BILLING:-$LIST}" --quiet >/dev/null
fi

say "2/7 تفعيل الخدمات المطلوبة (دقيقة أو دقيقتين)"
gcloud services enable cloudfunctions.googleapis.com run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  cloudscheduler.googleapis.com secretmanager.googleapis.com iam.googleapis.com --quiet

say "3/7 حسابات الخدمة، بأقل صلاحيات"
for a in "$NAME" naseej-build; do
  gcloud iam service-accounts describe "$a@$PROJECT.iam.gserviceaccount.com" >/dev/null 2>&1 || gcloud iam service-accounts create "$a" --display-name="$a" --quiet
done
again gcloud projects add-iam-policy-binding "$DATA" --member="serviceAccount:$RUN_SA" --role=roles/datastore.user --condition=None --quiet >/dev/null
again gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$BUILD_SA" --role=roles/cloudbuild.builds.builder --condition=None --quiet >/dev/null

say "4/7 مفاتيح الإشعارات"
# المفتاح السري يبقى في Secret Manager ولا يظهر على الشاشة
if ! gcloud secrets versions access latest --secret="$SECRET" >/dev/null 2>&1; then
  gcloud secrets describe "$SECRET" >/dev/null 2>&1 || gcloud secrets create "$SECRET" --replication-policy=automatic --quiet
  node -e 'const e=require("crypto").createECDH("prime256v1");e.generateKeys();const b=(x,n)=>Buffer.concat([Buffer.alloc(n-x.length),x]).toString("base64url");process.stdout.write(JSON.stringify({pub:b(e.getPublicKey(),65),priv:b(e.getPrivateKey(),32)}))' \
    | gcloud secrets versions add "$SECRET" --data-file=- --quiet >/dev/null
fi
again gcloud secrets add-iam-policy-binding "$SECRET" --member="serviceAccount:$RUN_SA" --role=roles/secretmanager.secretAccessor --quiet >/dev/null

say "5/7 فهرس قاعدة البيانات"
FIELD="https://firestore.googleapis.com/v1/projects/$DATA/databases/(default)/collectionGroups/data/fields/next"
api() { curl -fsS -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "x-goog-user-project: $DATA" "$@"; }
# يقرأ حالة الفهرس الشامل: READY أو CREATING أو none
state() { api "$FIELD" | node -pe 'const c=JSON.parse(require("fs").readFileSync(0,"utf8")).indexConfig||{};((c.indexes||[]).find(i=>i.queryScope==="COLLECTION_GROUP")||{state:"none"}).state'; }
if [ "$(state)" = "none" ]; then
  api -X PATCH "$FIELD?updateMask=indexConfig" -H 'Content-Type: application/json' -d '{"indexConfig":{"indexes":[
    {"queryScope":"COLLECTION","fields":[{"fieldPath":"next","order":"ASCENDING"}]},
    {"queryScope":"COLLECTION","fields":[{"fieldPath":"next","order":"DESCENDING"}]},
    {"queryScope":"COLLECTION_GROUP","fields":[{"fieldPath":"next","order":"ASCENDING"}]}]}}' >/dev/null
fi
for i in $(seq 1 40); do [ "$(state)" = "READY" ] && break; [ "$i" = 40 ] && stop "الفهرس ما جهز للحين. شغّل الأمر مرة ثانية بعد 10 دقائق."; sleep 15; done

say "6/7 تركيب الخدمة (3 إلى 5 دقائق)"
again gcloud functions deploy "$NAME" --gen2 --region="$REGION" --runtime=nodejs22 --source=. --entry-point=remind --trigger-http --no-allow-unauthenticated \
  --run-service-account="$RUN_SA" --build-service-account="projects/$PROJECT/serviceAccounts/$BUILD_SA" --set-env-vars="DATA_PROJECT=$DATA" --set-secrets="PUSH_KEYS=$SECRET:latest" \
  --memory=256Mi --timeout=55s --min-instances=0 --max-instances=1 --concurrency=1 --quiet
again gcloud functions add-invoker-policy-binding "$NAME" --region="$REGION" --member="serviceAccount:$RUN_SA" --quiet >/dev/null
URL="$(gcloud functions describe "$NAME" --gen2 --region="$REGION" --format='value(serviceConfig.uri)')"

say "7/7 التشغيل كل دقيقة"
DO=create; gcloud scheduler jobs describe "$NAME" --location="$REGION" >/dev/null 2>&1 && DO=update
gcloud scheduler jobs "$DO" http "$NAME" --location="$REGION" --schedule='* * * * *' --uri="$URL" --http-method=POST \
  --oidc-service-account-email="$RUN_SA" --oidc-token-audience="$URL" --attempt-deadline=60s --max-retry-attempts=0 --quiet >/dev/null

PUB="$(gcloud secrets versions access latest --secret="$SECRET" | node -pe 'JSON.parse(require("fs").readFileSync(0,"utf8")).pub')"
say "تم التركيب. انسخ هذا السطر وأرسله لكلود (مفتاح عام، إرساله آمن):"
echo "NASEEJ-KEY $PUB"

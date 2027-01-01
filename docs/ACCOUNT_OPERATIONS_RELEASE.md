# EGI CLUB account operations release checklist (draft, not published)
2027-01-01 KST. The live web game is 3.12.42; 3.12.43 is an isolated QA candidate. This is an operations checklist, not legal advice or a statement that Play review is complete.

## Owner decision and deployment sequence
1. Keep Firebase **Spark** free and guest play. Google provider is currently not enabled, and the GitHub Pages hostname is not currently in the OAuth approved-domain list. Obtain the owner’s approval for enabling **only** Google and adding the actual Pages host, with no paid upgrade. If Firebase requires a public support email or consent-screen details, ask the owner which dedicated address and app name may be shown; do not publish a private address by default.
2. Read current full RTDB rules again and compare semantic digest to the private 2027-01-01 export. Apply only the reviewed candidate after approval, never replace with a simplified QA rules file. Preserve all existing name, room, boat, sale/save, ranking and analytics validation. Compare console after save; retain original private backup as rollback. If new rule export differs, re-audit and re-test.
3. Before game code exposure, run real Google consent popup on the actual allowed HTTPS domain, no capture of credentials or tokens. Use a designated test identity (owner chooses, do not delete their real game progress). Test guest play and existing user migration; no forced Google signup. Production deletion of an existing account is never a QA test.
4. Only after final regression and working operator process, release 3.12.43 with scoped signup, recovery, logout and deletion paths. Preserve previous 3.12.42 rollback.
5. Google Play: real Android handset tests, iOS Safari for web, Android app packaging/signing, developer account registration (may be a fee; seek approval), data safety form, age/content rating, privacy policy link, in-app and external functional deletion path. No Play-ready claim until gates pass.

## Free account deletion administrator runbook (candidate)
- Request created only by same Google UID with recent authentication, explicit user confirmation, and server timestamp. Request signals pending, not deletion completed.
- A private operator receives the verified request and uses the reviewed **operator-run** CLI on an authorized admin machine, not a public endpoint or paid Cloud Function. No service-account secret in repository or chat. Configure restricted IAM/ADC with owner approval, confirm exact Firebase project, and keep credentials in authorized OS-managed storage.
- Run `node tools/account-deletion-operator.cjs --uid UID --rules-file reviewed-published-rules.json` first. Default dry run reads only scoped path existence and up to ten public rank records; outputs counts and any active shared boat deferral, no save body or nicknames.
- Only for a verified user deletion request and exact owner-approved operational workflow: rerun with `--execute --confirm UID`. Verify still-exact rules digest before destructive steps, private lock, Auth disabled/revoked, UID-scoped path cleanup and rank transaction, no residual target records, Auth removed last, then request removed. If active boat, wait until the indicated end; do not disrupt other users. Any failure leaves request and lock for safe retry.
- Keep the minimal private token lock at least two hours after successful Auth deletion, as Firebase ID tokens are valid for up to an hour. Purge it after retention using approved `--purge-lock --confirm UID` only if the request and Auth are absent. A daily operator sweep is proposed; actually schedule and test before publishing a retention promise.
- Establish a real processing owner and review cadence. Proposed service target: check pending requests daily, aim to process within 7 days; not promised until owner confirms capacity and the authorized CLI is tested against production configuration **read-only**. No actual user deletion during launch QA.
- A new Google login after deletion is a new Firebase UID, not the previous player's account. Guest local files/photos on their device are independent; explicit local cleanup available without further cloud writes while server request pending.

## Privacy policy content to confirm before publication (Korean and Japanese)
| 항목 / 項目 | 실제 수집·보관 / 内容 |
|---|---|
| 접속 / ログイン | 무료 게스트 이용은 익명 Firebase 사용자 ID. 선택형 Google 로그인은 Firebase Authentication의 계정 식별 정보·인증 세션; 게임 DB에 이메일·비밀번호를 따로 기록하지 않도록 설계. |
| 플레이 / プレイ | 닉네임, 위치·행동·인사 등 온라인 공용 공간에서 필요한 정보(공개 게임 정보). 개인 저장을 선택한 경우 SEA·장비·주택·조행일지 등 진행 기록. |
| 편지·대회 / 手紙・大会 | 이용자가 입력하거나 등록한 게임 내 공개 내용 및 기록. 개인정보·연락처를 쓰지 않도록 안내. |
| 이용 통계 / 利用統計 | 선택형 개선 통계(UID 연결 가능성이 있는 가명 처리 데이터: 메뉴 진입, 조작, 완료, 체류, 캠페인 등). 광고 프로필·판매 목적이 아님. 앱에서 실제 선택 상태와 항목 다시 확인. |
| 저장 / 保存 | Firebase Realtime Database 위치 싱가포르(asia-southeast1); Google Authentication 및 관련 제공업체 처리 범위 고지. 로컬 브라우저 저장·사진·사용자 내려받은 파일은 서버와 별개. |
| 삭제 / 削除 | 계정 삭제는 서버 기록과 인증 계정의 제거 요청. 앱 내부 신청과 별도 웹 신청. 소유권 있는 데이터만 삭제; 완료 후 복구 불가. 다른 Google 서비스 계정은 영향 없음. 기기 내 기록의 명시적 정리·로그아웃 지원. 보안 잠금용 최소 UID·시각은 일정 기간만 보유 후 제거. |
| 보존기간 / 保持期間 | 계정 데이터는 해당 이용 기간 및 요청 처리 완료 시까지. 원본 가명 통계 30일 제안, 비식별 집계만 이후 보존; 실제 자동/운영 제거를 구현·확인한 뒤 명시. 공용 실시간 정보 TTL과 서버 정리 주기를 별도 확인. |
| 문의 / お問い合わせ | 운영자 공식 명칭과 공개 지원 이메일을 **대표가 지정할 때까지 미정**. 개인정보 문의·정정/삭제 요청 수단이 실제 작동하는지 확인 후 공개. |

Korean/Japanese final legal copy, Google Play Data safety answers and retention must be verified against actual implementation. No assertion of legal compliance before owner decisions and applicable review. Official references:
- Firebase session and revoked tokens: https://firebase.google.com/docs/auth/admin/manage-sessions
- Google Play account deletion in-app and web requirements: https://support.google.com/googleplay/android-developer/answer/13327111

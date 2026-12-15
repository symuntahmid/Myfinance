# Google Play launch pack for ShorolMoney

The app name is still undecided. Replace "ShorolMoney" below once you choose one.
Everything here is a draft for you to check. You are the one who answers the Play Console forms.

## 1. Before you start

- Play developer account: US$25 once. A personal account made after 13 Nov 2023 needs a **closed test with at least 12 testers opted in for 14 days in a row**, then "Apply for production". Review is usually up to 7 days.
- A tester who leaves and joins again restarts their 14 days. Keep 15 or more testers.
- New apps must **target Android 16 (API level 36)** from 31 Aug 2026.

## 2. Make the Android file (PWA to Android app)

1. Go to pwabuilder.com and enter your live site address.
2. Choose Android, then Google Play. Set:
   - Package ID: something you own, for example `com.yourname.shorolmoney`. It can never change after publishing.
   - Name: your final app name.
   - Target API: 36 (or the newest the tool offers).
   - Signing: let PWABuilder create a key and **keep the key file and passwords safe**. Also turn on Play App Signing when you upload.
3. Download the `.aab` file. This is what you upload to Play.
4. In Play Console, open Setup, App signing and copy the **SHA-256 certificate fingerprint**.
5. Open `public/.well-known/assetlinks.json` in this project and replace the two REPLACE_WITH values with your package ID and that fingerprint. Publish the site. Check that `https://YOUR-SITE/.well-known/assetlinks.json` opens in a browser. Without this the app shows a browser bar at the top.

## 3. Store listing (copy and paste)

**Short description (80 characters or fewer)**
- English: Track spending, plan budgets and save, built for Bangladesh. Works offline.
- Bengali: খরচের হিসাব, বাজেট আর সঞ্চয়, বাংলাদেশের জন্য। ইন্টারনেট ছাড়াও চলে।

**Full description, English**

ShorolMoney is a simple money app made for Bangladesh. Add what you spend and earn in a few taps, see where your money goes, and plan ahead.

What you can do
- Budget: set limits for food, rent and bills and see what is left each day
- Recurring: add salary, rent and bills once and they repeat on time
- Accounts: Cash, bKash/Nagad and Bank in one place
- Goals, debt plan, somiti and investments (DPS, sanchayapatra, shares)
- Trip split: share a trip's costs with friends and settle up
- Tax and e-TIN guide: estimate your income tax and follow the steps
- Calculators, bank holidays, reminders and reports
- English and Bangla, light and dark

Your privacy
- Your data stays on your phone. There is no account and no ads.
- Works without internet. Save a backup file whenever you like.

Please note: ShorolMoney is a personal tool. Its numbers are estimates, not financial or tax advice. It is not connected to any bank or government body, including NBR.

**Full description, Bengali**

ShorolMoney বাংলাদেশের জন্য বানানো সহজ টাকার হিসাবের অ্যাপ। কয়েক ট্যাপে খরচ ও আয় লিখুন, দেখুন টাকা কোথায় যায়, আর আগে থেকে পরিকল্পনা করুন।

যা যা করা যায়
- বাজেট: খাবার, ভাড়া আর বিলের সীমা ঠিক করুন, প্রতিদিন দেখুন কত বাকি
- নিয়মিত: বেতন, ভাড়া, বিল একবার যোগ করুন, সময়মতো নিজে থেকে হবে
- অ্যাকাউন্ট: নগদ, বিকাশ/নগদ আর ব্যাংক এক জায়গায়
- লক্ষ্য, ঋণ পরিকল্পনা, সমিতি ও বিনিয়োগ (ডিপিএস, সঞ্চয়পত্র, শেয়ার)
- ট্রিপ হিসাব: বন্ধুদের সাথে ট্রিপের খরচ ভাগ করে হিসাব মেটান
- কর ও ই-টিআইএন গাইড: আয়কর হিসাব করুন আর ধাপগুলো দেখুন
- ক্যালকুলেটর, ব্যাংক ছুটি, রিমাইন্ডার ও রিপোর্ট
- বাংলা ও ইংরেজি, আলো ও অন্ধকার থিম

আপনার গোপনীয়তা
- আপনার তথ্য থাকে আপনার ফোনেই। কোনো অ্যাকাউন্ট বা বিজ্ঞাপন নেই।
- ইন্টারনেট ছাড়াও চলে। যখন খুশি ব্যাকআপ ফাইল সেভ করতে পারেন।

মনে রাখবেন: ShorolMoney একটি ব্যক্তিগত টুল। এর হিসাব আনুমানিক, আর্থিক বা কর পরামর্শ নয়। এটি কোনো ব্যাংক বা সরকারি সংস্থা, এনবিআরসহ, এর সাথে যুক্ত নয়।

Do not add: "best app", "guaranteed", "earn money", the logo of any bank, or words that make it look official.

**Graphics you need**
- App icon 512 x 512: `public/icon-512.png`
- Feature graphic 1024 x 500 (not made yet)
- At least 4 phone screenshots (take them on your phone: Home, Budget, Recurring, Trip split, Tax, Reports)

## 4. Play Console forms (suggested answers, check each one yourself)

- **Category:** Finance (or Productivity). Tags such as Budgeting and Personal finance.
- **Privacy policy URL:** `https://YOUR-SITE/privacy`
- **Ads:** No ads.
- **App access:** All functionality is available without login.
- **Target audience:** 18 and over.
- **Content rating:** answer the questionnaire honestly. There is no violence, gambling or user-to-user chat, so it should be Everyone.
- **Financial features declaration:** Play lists the features. Choose "My app doesn't provide any financial features" only if that is true for you. The tax estimate and savings or debt tips may count as financial planning or advice, so read the options and pick the ones that match. The app has **no loans, no payments, no money transfers and no cryptocurrency**. A wrong answer is a common reason for rejection.
- **Data safety:**
  - Data collected by the app: none, because everything stays on the device and nothing is sent to us.
  - Data shared: none.
  - Security practices: data is stored on the device. Users can delete all data in Settings, Delete my data.
  - Note the website host (Vercel) can log technical details such as IP address when the app loads its pages. Read the Data safety help text and decide whether to mention this. When unsure, be more open.
- **Permissions to expect:** camera (receipt scanning) and microphone (voice entry). Both are asked only when the person uses that feature.
- **Government apps / health / news:** No.

## 5. Closed test plan (14 days)

1. Create a Closed testing track and upload the `.aab`.
2. Add 15 or more testers by email (friends, family, classmates) or through a Google Group.
3. Ask each tester to open the test link, tap "Become a tester", install, and open the app a few times during the 14 days.
4. Collect a little feedback, fix bugs, and note what you changed. The production form asks about it.
5. After 14 days, tap "Apply for production" on the Dashboard.

## 6. Still on you

- Choose the final app name and check no other Play app or trademark uses it.
- Replace the contact email with an app email in `app/data/appInfo.ts` (`CONTACT_EMAIL`). It appears on the Privacy and Terms pages.
- Have a lawyer read the Privacy and Terms pages.
- Check the tax figures against the Finance Act 2026 text or NBR's site before the first release, and again each July.
- Test on at least one real Android phone, including airplane mode.

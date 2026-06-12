import {
  Bell,
  Bookmark,
  Calendar,
  ChevronRight,
  Code2,
  Edit3,
  Github,
  Home,
  Link as LinkIcon,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  Trash2,
  User,
  Users,
} from "lucide-react";
import type { User as FirebaseUser } from "firebase/auth";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  createOrUpdateUserDocument,
  logoutFromFirebase,
  signInWithGoogle,
  subscribeToAuthState,
} from "./auth";
import { applications, applicants, chatMessages, recruitments } from "./data";
import { isFirebaseReady } from "./firebase";
import type { Application, Page, Recruitment } from "./types";

const skillOptions = [
  "TypeScript",
  "React",
  "Next.js",
  "Firebase",
  "Python",
  "Figma",
  "UI/UX",
  "Tailwind CSS",
];

const navItems: { page: Page; label: string; icon: typeof Home }[] = [
  { page: "home", label: "ホーム", icon: Home },
  { page: "list", label: "募集一覧", icon: Search },
  { page: "create", label: "募集作成", icon: Plus },
  { page: "applications", label: "応募一覧", icon: Bookmark },
  { page: "manage", label: "募集管理", icon: Settings },
  { page: "chats", label: "メッセージ", icon: MessageSquare },
  { page: "profile", label: "プロフィール", icon: User },
];

const pageTitles: Record<Page, string> = {
  top: "トップページ",
  login: "ログイン",
  home: "ホーム",
  list: "募集一覧",
  detail: "募集詳細",
  create: "募集作成",
  profile: "プロフィール",
  profileEdit: "プロフィール編集",
  applications: "応募一覧",
  manage: "募集管理",
  applicants: "応募者一覧",
  chats: "チャット一覧",
  chat: "チャット",
};

function App() {
  const [page, setPage] = useState<Page>("top");
  const [selectedRecruitment, setSelectedRecruitment] = useState(recruitments[0]);
  const [query, setQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState("すべて");
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [draftMessage, setDraftMessage] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((user) => {
      setCurrentUser(user);
      setIsAuthLoading(false);

      if (!user) {
        return;
      }

      createOrUpdateUserDocument(user)
        .then(() => {
          console.info("Firestore user document synced:", user.uid);
        })
        .catch((error) => {
          console.error("Firestore user document sync failed:", error);
          setAuthError(
            error instanceof Error
              ? error.message
              : "Firestoreへのユーザー保存に失敗しました。",
          );
        });
    });

    return unsubscribe;
  }, []);

  const filteredRecruitments = useMemo(() => {
    return recruitments.filter((recruitment) => {
      const matchesQuery =
        recruitment.title.includes(query) ||
        recruitment.hackathonName.includes(query) ||
        recruitment.description.includes(query);
      const matchesSkill =
        skillFilter === "すべて" ||
        recruitment.requiredSkills.includes(skillFilter);
      return matchesQuery && matchesSkill;
    });
  }, [query, skillFilter]);

  const navigate = (nextPage: Page) => setPage(nextPage);

  const openRecruitment = (recruitment: Recruitment) => {
    setSelectedRecruitment(recruitment);
    setPage("detail");
  };

  const login = async () => {
    setAuthError("");
    setAuthNotice("");

    try {
      setIsAuthLoading(true);
      const user = await signInWithGoogle();
      setAuthNotice("Firestoreにユーザー情報を保存しています...");
      await createOrUpdateUserDocument(user);
      setAuthNotice("");
      setPage("home");
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : "ログインに失敗しました。もう一度お試しください。",
      );
    } finally {
      setIsAuthLoading(false);
    }
  };

  const logout = async () => {
    setAuthError("");
    setAuthNotice("");
    await logoutFromFirebase();
    setCurrentUser(null);
    setPage("top");
  };

  if (page === "top") {
    return (
      <TopPage
        onLogin={() => navigate("login")}
        onSignup={() => navigate("login")}
        onOpen={openRecruitment}
      />
    );
  }

  if (page === "login") {
    return (
      <LoginPage
        authError={authError}
        authNotice={authNotice}
        isLoading={isAuthLoading}
        onLogin={login}
        onBack={() => navigate("top")}
      />
    );
  }

  return (
    <AppShell
      page={page}
      currentUser={currentUser}
      onNavigate={navigate}
      onLogout={logout}
    >
      {page === "home" && (
        <HomePage
          onOpen={openRecruitment}
          onViewAll={() => navigate("list")}
          query={query}
          setQuery={setQuery}
        />
      )}
      {page === "list" && (
        <RecruitmentListPage
          recruitments={filteredRecruitments}
          query={query}
          skillFilter={skillFilter}
          onQueryChange={setQuery}
          onSkillFilterChange={setSkillFilter}
          onOpen={openRecruitment}
        />
      )}
      {page === "detail" && (
        <RecruitmentDetailPage
          recruitment={selectedRecruitment}
          onApply={() => navigate("applications")}
          onSave={() => navigate("list")}
        />
      )}
      {page === "create" && <CreateRecruitmentPage />}
      {page === "profile" && (
        <ProfilePage
          currentUser={currentUser}
          onEdit={() => navigate("profileEdit")}
        />
      )}
      {page === "profileEdit" && (
        <ProfileEditPage onSave={() => navigate("profile")} />
      )}
      {page === "applications" && (
        <ApplicationsPage applications={applications} />
      )}
      {page === "manage" && (
        <ManageRecruitmentsPage
          onCreate={() => navigate("create")}
          onApplicants={() => navigate("applicants")}
          onOpen={openRecruitment}
        />
      )}
      {page === "applicants" && <ApplicantsPage />}
      {page === "chats" && (
        <ChatListPage
          onOpen={() => {
            setSelectedRecruitment(recruitments[0]);
            navigate("chat");
          }}
        />
      )}
      {page === "chat" && (
        <ChatRoomPage
          recruitment={selectedRecruitment}
          draftMessage={draftMessage}
          onDraftChange={setDraftMessage}
        />
      )}
    </AppShell>
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <button
      className="flex items-center gap-2 text-left text-lg font-black text-ink"
      onClick={onClick}
      type="button"
    >
      <span className="grid h-8 w-8 place-items-center rounded-md bg-brand-600 text-white">
        <Code2 size={18} />
      </span>
      HackLink
    </button>
  );
}

function TopPage({
  onLogin,
  onSignup,
  onOpen,
}: {
  onLogin: () => void;
  onSignup: () => void;
  onOpen: (recruitment: Recruitment) => void;
}) {
  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Brand />
          <div className="flex items-center gap-3">
            <button className="btn-secondary" onClick={onLogin} type="button">
              ログイン
            </button>
            <button className="btn-primary" onClick={onSignup} type="button">
              新規登録
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[1fr_0.9fr] lg:py-20">
        <div>
          <p className="mb-4 inline-flex rounded bg-brand-50 px-3 py-1 text-sm font-bold text-brand-700">
            ハッカソン参加者向けチームマッチング
          </p>
          <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-normal text-ink sm:text-5xl">
            ハッカソンで、最高の仲間と最高の未来をつくろう。
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
            HackLinkは、スキルや役割をもとに募集を探し、応募から承認、チーム連絡までをまとめて進められるサービスです。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn-primary" onClick={onLogin} type="button">
              <LogIn size={18} />
              ログイン
            </button>
            <button className="btn-secondary" onClick={onSignup} type="button">
              新規登録
            </button>
          </div>
        </div>
        <div className="relative min-h-[340px] overflow-hidden rounded-lg border border-line bg-[#f2f7ff] p-8">
          <div className="absolute right-8 top-8 grid h-14 w-14 place-items-center rounded-full bg-amber text-white shadow-soft">
            <Sparkles size={26} />
          </div>
          <div className="absolute left-10 top-16 rounded-md bg-white px-3 py-2 text-sm font-bold shadow-soft">
            &lt;/&gt;
          </div>
          <div className="absolute bottom-8 left-8 right-8 grid grid-cols-3 gap-4">
            {["Engineer", "Designer", "Planner"].map((role, index) => (
              <div
                className="rounded-lg bg-white p-4 text-center shadow-soft"
                key={role}
              >
                <div
                  className={`mx-auto mb-3 h-16 w-16 rounded-full ${
                    index === 0
                      ? "bg-brand-100"
                      : index === 1
                        ? "bg-amber/30"
                        : "bg-mint/20"
                  }`}
                />
                <p className="text-sm font-bold">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-black">募集中のチーム</h2>
          <button className="text-sm font-bold text-brand-700" type="button">
            すべて見る
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {recruitments.slice(0, 3).map((recruitment) => (
            <RecruitmentCard
              key={recruitment.id}
              recruitment={recruitment}
              onOpen={onOpen}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

function LoginPage({
  authError,
  authNotice,
  isLoading,
  onLogin,
  onBack,
}: {
  authError: string;
  authNotice: string;
  isLoading: boolean;
  onLogin: () => void;
  onBack: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f9fc] px-5 py-10">
      <section className="w-full max-w-md rounded-lg border border-line bg-white p-8 shadow-soft">
        <div className="mb-8 flex justify-center">
          <Brand onClick={onBack} />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-black">ログイン</h1>
          <p className="mt-3 text-sm text-slate-500">
            アカウントにログインしてサービスを利用しましょう
          </p>
        </div>

        <button
          className="mt-8 flex h-12 w-full items-center justify-center gap-3 rounded-md border border-line bg-white text-sm font-bold transition hover:bg-slate-50"
          disabled={isLoading || !isFirebaseReady}
          onClick={onLogin}
          type="button"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-lg font-black text-brand-600">
            G
          </span>
          {isLoading ? "ログイン中..." : "Googleでログイン"}
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-line" />
          または
          <span className="h-px flex-1 bg-line" />
        </div>

        <label className="mb-4 block text-sm font-bold">
          メールアドレス
          <input className="input mt-2" placeholder="メールアドレスを入力" />
        </label>
        <label className="mb-4 block text-sm font-bold">
          パスワード
          <input
            className="input mt-2"
            placeholder="パスワードを入力"
            type="password"
          />
        </label>
        <button
          className="btn-primary mt-3 w-full disabled:cursor-not-allowed disabled:bg-slate-300"
          disabled={isLoading || !isFirebaseReady}
          onClick={onLogin}
          type="button"
        >
          {isLoading ? "ログイン中..." : "ログイン"}
        </button>
        {authError && (
          <p className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-sm font-bold text-rose-600">
            {authError}
          </p>
        )}
        {authNotice && (
          <p className="mt-4 rounded-md bg-brand-50 px-3 py-2 text-sm font-bold text-brand-700">
            {authNotice}
          </p>
        )}
        <p className="mt-6 text-center text-sm text-slate-500">
          アカウントをお持ちでない方は{" "}
          <button className="font-bold text-brand-700" type="button">
            新規登録はこちら
          </button>
        </p>
        <p className="mt-5 rounded-md bg-brand-50 px-3 py-2 text-xs leading-5 text-brand-700">
          Firebase設定: {isFirebaseReady ? "接続準備OK" : ".env.local未設定"}
        </p>
      </section>
    </main>
  );
}

function AppShell({
  page,
  currentUser,
  onNavigate,
  onLogout,
  children,
}: {
  page: Page;
  currentUser: FirebaseUser | null;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f7f9fc]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 border-r border-line bg-white lg:block">
        <div className="border-b border-line px-5 py-4">
          <Brand onClick={() => onNavigate("home")} />
        </div>
        <nav className="space-y-1 p-3">
          {navItems.map(({ page: itemPage, label, icon: Icon }) => (
            <button
              className={`flex h-11 w-full items-center gap-3 rounded-md px-3 text-sm font-bold transition ${
                page === itemPage
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
              key={itemPage}
              onClick={() => onNavigate(itemPage)}
              type="button"
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-10 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                className="grid h-10 w-10 place-items-center rounded-md border border-line lg:hidden"
                type="button"
              >
                <Menu size={20} />
              </button>
              <div>
                <p className="text-xs text-slate-500">ホーム / {pageTitles[page]}</p>
                <h1 className="text-lg font-black">{pageTitles[page]}</h1>
              </div>
            </div>
            <div className="hidden max-w-md flex-1 items-center gap-2 sm:flex">
              <Search className="text-slate-400" size={18} />
              <input
                className="input h-10"
                placeholder="キーワードで検索"
                readOnly
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                className="grid h-10 w-10 place-items-center rounded-md border border-line bg-white"
                type="button"
              >
                <Bell size={18} />
              </button>
              <button
                className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-brand-700"
                onClick={() => onNavigate("profile")}
                type="button"
              >
                {currentUser?.photoURL ? (
                  <img
                    alt={currentUser.displayName ?? "ユーザー"}
                    className="h-10 w-10 rounded-full object-cover"
                    src={currentUser.photoURL}
                  />
                ) : (
                  <User size={18} />
                )}
              </button>
              {currentUser && (
                <button
                  className="hidden h-10 items-center gap-2 rounded-md border border-line px-3 text-sm font-bold text-slate-600 sm:inline-flex"
                  onClick={onLogout}
                  type="button"
                >
                  <LogOut size={16} />
                  ログアウト
                </button>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}

function HomePage({
  onOpen,
  onViewAll,
  query,
  setQuery,
}: {
  onOpen: (recruitment: Recruitment) => void;
  onViewAll: () => void;
  query: string;
  setQuery: (query: string) => void;
}) {
  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["募集中", "12件", "いま参加できるチーム"],
          ["応募中", "4件", "結果待ちの応募"],
          ["未読", "3件", "新しいメッセージ"],
        ].map(([label, value, caption]) => (
          <div className="panel p-5" key={label}>
            <p className="text-sm font-bold text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-black">{value}</p>
            <p className="mt-1 text-sm text-slate-500">{caption}</p>
          </div>
        ))}
      </section>

      <section className="panel p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              className="input pl-10"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="キーワードで募集を探す"
              value={query}
            />
          </div>
          <button className="btn-primary" onClick={onViewAll} type="button">
            募集を探す
          </button>
        </div>
      </section>

      <RecruitmentSection
        title="新着の募集"
        recruitments={recruitments.slice(0, 3)}
        onOpen={onOpen}
        onViewAll={onViewAll}
      />
      <RecruitmentSection
        title="おすすめの募集"
        recruitments={[recruitments[3], recruitments[1]]}
        onOpen={onOpen}
      />
    </div>
  );
}

function RecruitmentListPage({
  recruitments,
  query,
  skillFilter,
  onQueryChange,
  onSkillFilterChange,
  onOpen,
}: {
  recruitments: Recruitment[];
  query: string;
  skillFilter: string;
  onQueryChange: (value: string) => void;
  onSkillFilterChange: (value: string) => void;
  onOpen: (recruitment: Recruitment) => void;
}) {
  return (
    <div className="space-y-5">
      <section className="panel p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_160px]">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              className="input pl-10"
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="キーワードで検索"
              value={query}
            />
          </div>
          <select
            className="input"
            onChange={(event) => onSkillFilterChange(event.target.value)}
            value={skillFilter}
          >
            <option>すべて</option>
            {skillOptions.map((skill) => (
              <option key={skill}>{skill}</option>
            ))}
          </select>
          <select className="input" defaultValue="new">
            <option value="new">新着順</option>
            <option value="deadline">締切が近い順</option>
            <option value="capacity">募集人数順</option>
          </select>
        </div>
      </section>

      <section className="space-y-3">
        {recruitments.map((recruitment) => (
          <RecruitmentRow
            key={recruitment.id}
            recruitment={recruitment}
            onOpen={onOpen}
          />
        ))}
      </section>
    </div>
  );
}

function RecruitmentDetailPage({
  recruitment,
  onApply,
  onSave,
}: {
  recruitment: Recruitment;
  onApply: () => void;
  onSave: () => void;
}) {
  return (
    <article className="panel overflow-hidden">
      <div className="border-b border-line p-6">
        <span className="chip">{recruitment.category}</span>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-2xl font-black leading-snug">{recruitment.title}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <User size={16} />
                田中 太郎 @tanaka_dev
              </span>
              <span className="flex items-center gap-2">
                <Calendar size={16} />
                投稿日 {recruitment.createdAt}
              </span>
            </div>
          </div>
          <span className="status-pill bg-mint/10 text-mint">
            {recruitment.status}
          </span>
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-8">
          <section>
            <h3 className="mb-3 text-lg font-black">募集内容</h3>
            <p className="leading-8 text-slate-600">{recruitment.description}</p>
          </section>
          <section>
            <h3 className="mb-3 text-lg font-black">求めるスキル</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>・{recruitment.requiredSkills.join(" / ")}</li>
              <li>・GitHubでの共同開発経験がある方</li>
              <li>・チームでの開発経験がある方</li>
            </ul>
          </section>
          <section>
            <h3 className="mb-3 text-lg font-black">使用技術</h3>
            <div className="flex flex-wrap gap-2">
              {recruitment.requiredSkills.map((skill) => (
                <span className="chip" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </div>
        <aside className="space-y-4">
          <div className="rounded-lg border border-line p-4">
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between">
                <dt className="font-bold text-slate-500">募集人数</dt>
                <dd className="font-black">
                  {recruitment.applied}/{recruitment.capacity}人
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-bold text-slate-500">締切</dt>
                <dd>{recruitment.deadline}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-bold text-slate-500">活動期間</dt>
                <dd>2025/07/01 - 2025/10/01</dd>
              </div>
            </dl>
          </div>
          <button className="btn-primary w-full" onClick={onApply} type="button">
            応募する
          </button>
          <button className="btn-secondary w-full" onClick={onSave} type="button">
            保存する
          </button>
        </aside>
      </div>
    </article>
  );
}

function CreateRecruitmentPage() {
  return (
    <section className="panel p-6">
      <form className="grid gap-5">
        <label className="block text-sm font-bold">
          タイトル
          <input
            className="input mt-2"
            placeholder="例）AIハッカソンで一緒に開発する仲間募集！"
          />
        </label>
        <label className="block text-sm font-bold">
          ハッカソン名
          <input className="input mt-2" placeholder="例）AIハッカソン2025" />
        </label>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-bold">
            募集人数
            <select className="input mt-2" defaultValue="">
              <option value="" disabled>
                選択してください
              </option>
              {[1, 2, 3, 4, 5].map((count) => (
                <option key={count}>{count}人</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold">
            締切日
            <input className="input mt-2" type="date" />
          </label>
        </div>
        <div>
          <p className="mb-3 text-sm font-bold">求めるスキル</p>
          <div className="flex flex-wrap gap-2">
            {skillOptions.map((skill) => (
              <label
                className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-bold"
                key={skill}
              >
                <input type="checkbox" />
                {skill}
              </label>
            ))}
          </div>
        </div>
        <label className="block text-sm font-bold">
          募集内容
          <textarea
            className="textarea mt-2"
            placeholder="どんなプロダクトを作りたいか、チームの目標などを入力してください"
          />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="btn-primary flex-1" type="button">
            募集を公開する
          </button>
          <button className="btn-secondary flex-1" type="button">
            下書き保存
          </button>
        </div>
      </form>
    </section>
  );
}

function ProfilePage({
  currentUser,
  onEdit,
}: {
  currentUser: FirebaseUser | null;
  onEdit: () => void;
}) {
  return (
    <section className="panel p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
          {currentUser?.photoURL ? (
            <img
              alt={currentUser.displayName ?? "ユーザー"}
              className="h-24 w-24 rounded-full object-cover"
              src={currentUser.photoURL}
            />
          ) : (
            <User size={42} />
          )}
        </div>
        <div className="flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-2xl font-black">
                {currentUser?.displayName ?? "山田 花子"}
              </h2>
              <p className="mt-1 text-slate-500">
                {currentUser?.email ?? "@hanako_dev"}
              </p>
            </div>
            <button className="btn-secondary" onClick={onEdit} type="button">
              <Edit3 size={16} />
              編集
            </button>
          </div>
          <section className="mt-8 border-t border-line pt-6">
            <h3 className="mb-3 text-sm font-black">自己紹介</h3>
            <p className="leading-8 text-slate-600">
              フロントエンドエンジニアを目指して勉強中です。ハッカソンで積極的に参加して、いろんな人と一緒に開発したいです。
            </p>
          </section>
          <section className="mt-6">
            <h3 className="mb-3 text-sm font-black">スキル</h3>
            <div className="flex flex-wrap gap-2">
              {["TypeScript", "React", "Next.js", "Figma", "Tailwind CSS"].map(
                (skill) => (
                  <span className="chip" key={skill}>
                    {skill}
                  </span>
                ),
              )}
            </div>
          </section>
          <section className="mt-6 grid gap-3 text-sm">
            <a className="flex items-center gap-2 text-brand-700" href="#">
              <Github size={16} />
              https://github.com/hanako-dev
            </a>
            <a className="flex items-center gap-2 text-brand-700" href="#">
              <LinkIcon size={16} />
              https://hanako-portfolio.com
            </a>
          </section>
        </div>
      </div>
    </section>
  );
}

function ProfileEditPage({ onSave }: { onSave: () => void }) {
  return (
    <section className="panel p-6">
      <form className="grid gap-5">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="grid h-24 w-24 place-items-center rounded-full bg-brand-100 text-brand-700">
            <User size={42} />
          </div>
          <button className="btn-secondary" type="button">
            画像を変更
          </button>
        </div>
        <label className="block text-sm font-bold">
          名前
          <input className="input mt-2" defaultValue="山田 花子" />
        </label>
        <label className="block text-sm font-bold">
          自己紹介
          <textarea
            className="textarea mt-2"
            defaultValue="フロントエンドエンジニアを目指して勉強中です。ハッカソンに積極的に参加して、いろんな人と一緒に開発したいです。"
          />
        </label>
        <div>
          <p className="mb-3 text-sm font-bold">スキル</p>
          <div className="flex flex-wrap gap-2">
            {skillOptions.map((skill) => (
              <label
                className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-bold"
                key={skill}
              >
                <input defaultChecked={skill !== "Python"} type="checkbox" />
                {skill}
              </label>
            ))}
          </div>
        </div>
        <label className="block text-sm font-bold">
          GitHub URL
          <input className="input mt-2" defaultValue="https://github.com/hanako-dev" />
        </label>
        <label className="block text-sm font-bold">
          ポートフォリオURL
          <input className="input mt-2" defaultValue="https://hanako-portfolio.com" />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="btn-primary flex-1" onClick={onSave} type="button">
            保存する
          </button>
          <button className="btn-secondary flex-1" onClick={onSave} type="button">
            キャンセル
          </button>
        </div>
      </form>
    </section>
  );
}

function ApplicationsPage({ applications }: { applications: Application[] }) {
  const statusClass = {
    審査中: "bg-amber/20 text-[#9a6200]",
    承認: "bg-mint/10 text-mint",
    不承認: "bg-rose-50 text-rose-600",
  };

  return (
    <section className="space-y-3">
      <div className="flex gap-2 border-b border-line">
        {["すべて", "審査中", "承認済み", "不採用"].map((tab, index) => (
          <button
            className={`px-4 py-3 text-sm font-bold ${
              index === 0
                ? "border-b-2 border-brand-600 text-brand-700"
                : "text-slate-500"
            }`}
            key={tab}
            type="button"
          >
            {tab}
          </button>
        ))}
      </div>
      {applications.map((application) => (
        <div className="panel p-5" key={application.id}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="font-black leading-6">{application.recruitmentTitle}</h3>
              <p className="mt-2 text-sm text-slate-500">
                応募日：{application.appliedAt}
              </p>
            </div>
            <span className={`status-pill ${statusClass[application.status]}`}>
              {application.status}
            </span>
          </div>
        </div>
      ))}
    </section>
  );
}

function ManageRecruitmentsPage({
  onCreate,
  onApplicants,
  onOpen,
}: {
  onCreate: () => void;
  onApplicants: () => void;
  onOpen: (recruitment: Recruitment) => void;
}) {
  return (
    <section className="space-y-4">
      {recruitments.slice(0, 3).map((recruitment) => (
        <div className="panel p-5" key={recruitment.id}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-black">{recruitment.title}</h3>
              <p className="mt-2 text-sm text-slate-500">
                {recruitment.applied}/{recruitment.capacity}人 ・ 締切{" "}
                {recruitment.deadline}
              </p>
            </div>
            <div className="flex gap-2">
              <IconButton label="編集">
                <Edit3 size={17} />
              </IconButton>
              <IconButton label="応募者" onClick={onApplicants}>
                <Users size={17} />
              </IconButton>
              <IconButton label="詳細" onClick={() => onOpen(recruitment)}>
                <ChevronRight size={17} />
              </IconButton>
              <IconButton label="削除">
                <Trash2 size={17} />
              </IconButton>
            </div>
          </div>
        </div>
      ))}
      <button className="btn-secondary w-full" onClick={onCreate} type="button">
        <Plus size={18} />
        新しい募集を作成
      </button>
    </section>
  );
}

function ApplicantsPage() {
  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-line p-5">
        <h2 className="text-xl font-black">{recruitments[0].title}</h2>
        <p className="mt-2 text-sm text-slate-500">
          応募者 {recruitments[0].applied}/{recruitments[0].capacity}人
        </p>
      </div>
      <div className="divide-y divide-line">
        {applicants.map((applicant) => (
          <div
            className="grid gap-4 p-5 md:grid-cols-[1.2fr_1fr_120px_160px]"
            key={applicant.id}
          >
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-brand-100 text-brand-700">
                <User size={19} />
              </div>
              <div>
                <p className="font-black">{applicant.name}</p>
                <p className="text-sm text-slate-500">{applicant.role}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {applicant.skills.map((skill) => (
                <span className="chip" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
            <p className="text-sm text-slate-500">{applicant.appliedAt}</p>
            <div className="flex gap-2">
              <button className="btn-secondary h-9 flex-1 px-3" type="button">
                承認
              </button>
              <button className="btn-secondary h-9 flex-1 px-3" type="button">
                不承認
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ChatListPage({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="panel overflow-hidden">
      {recruitments.slice(0, 4).map((recruitment, index) => (
        <button
          className="flex w-full items-center gap-4 border-b border-line p-5 text-left transition last:border-b-0 hover:bg-slate-50"
          key={recruitment.id}
          onClick={onOpen}
          type="button"
        >
          <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-100 text-brand-700">
            <MessageSquare size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <h3 className="truncate font-black">{recruitment.title}</h3>
              <span className="text-xs text-slate-400">
                {index === 0 ? "10:50" : "昨日"}
              </span>
            </div>
            <p className="mt-1 truncate text-sm text-slate-500">
              山田：よろしくお願いします！
            </p>
          </div>
          {index === 0 && (
            <span className="grid h-6 min-w-6 place-items-center rounded-full bg-brand-600 px-2 text-xs font-bold text-white">
              2
            </span>
          )}
        </button>
      ))}
    </section>
  );
}

function ChatRoomPage({
  recruitment,
  draftMessage,
  onDraftChange,
}: {
  recruitment: Recruitment;
  draftMessage: string;
  onDraftChange: (value: string) => void;
}) {
  return (
    <section className="panel flex min-h-[calc(100vh-9rem)] flex-col overflow-hidden">
      <div className="border-b border-line p-5">
        <h2 className="font-black">{recruitment.title}</h2>
        <p className="mt-1 text-sm text-slate-500">メンバー 3人</p>
      </div>
      <div className="flex-1 space-y-5 bg-[#fbfcff] p-5">
        {chatMessages.map((message) => (
          <div
            className={`flex ${message.mine ? "justify-end" : "justify-start"}`}
            key={message.id}
          >
            <div
              className={`max-w-[78%] rounded-lg px-4 py-3 shadow-sm ${
                message.mine
                  ? "bg-brand-600 text-white"
                  : "border border-line bg-white text-ink"
              }`}
            >
              <p className="mb-1 text-xs font-bold opacity-70">{message.sender}</p>
              <p className="text-sm leading-6">{message.text}</p>
              <p className="mt-1 text-right text-xs opacity-70">{message.time}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-line bg-white p-4">
        <div className="flex gap-3">
          <input
            className="input"
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder="メッセージを入力..."
            value={draftMessage}
          />
          <button className="btn-primary w-12 px-0" type="button">
            <Send size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

function RecruitmentSection({
  title,
  recruitments,
  onOpen,
  onViewAll,
}: {
  title: string;
  recruitments: Recruitment[];
  onOpen: (recruitment: Recruitment) => void;
  onViewAll?: () => void;
}) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-black">{title}</h2>
        {onViewAll && (
          <button
            className="text-sm font-bold text-brand-700"
            onClick={onViewAll}
            type="button"
          >
            すべて見る
          </button>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {recruitments.map((recruitment) => (
          <RecruitmentCard
            key={recruitment.id}
            recruitment={recruitment}
            onOpen={onOpen}
          />
        ))}
      </div>
    </section>
  );
}

function RecruitmentCard({
  recruitment,
  onOpen,
}: {
  recruitment: Recruitment;
  onOpen: (recruitment: Recruitment) => void;
}) {
  return (
    <button
      className="panel flex h-full flex-col p-5 text-left transition hover:-translate-y-0.5 hover:shadow-soft"
      onClick={() => onOpen(recruitment)}
      type="button"
    >
      <span className="chip w-fit">{recruitment.category}</span>
      <h3 className="mt-4 min-h-12 font-black leading-6">{recruitment.title}</h3>
      <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
        <span>
          {recruitment.applied}/{recruitment.capacity}人
        </span>
        <span>締切 {recruitment.deadline}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {recruitment.requiredSkills.slice(0, 2).map((skill) => (
          <span className="chip" key={skill}>
            {skill}
          </span>
        ))}
      </div>
    </button>
  );
}

function RecruitmentRow({
  recruitment,
  onOpen,
}: {
  recruitment: Recruitment;
  onOpen: (recruitment: Recruitment) => void;
}) {
  return (
    <button
      className="panel flex w-full items-center gap-4 p-5 text-left transition hover:bg-slate-50"
      onClick={() => onOpen(recruitment)}
      type="button"
    >
      <div className="min-w-0 flex-1">
        <span className="chip">{recruitment.category}</span>
        <h3 className="mt-2 truncate font-black">{recruitment.title}</h3>
        <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
          <span>
            {recruitment.applied}/{recruitment.capacity}人
          </span>
          <span>締切 {recruitment.deadline}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {recruitment.requiredSkills.map((skill) => (
            <span className="chip" key={skill}>
              {skill}
            </span>
          ))}
        </div>
      </div>
      <ChevronRight className="text-slate-400" size={20} />
    </button>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      aria-label={label}
      className="grid h-10 w-10 place-items-center rounded-md border border-line bg-white text-slate-600 transition hover:bg-slate-50"
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}

export default App;

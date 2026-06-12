import { FirebaseError } from "firebase/app";
import type { User } from "firebase/auth";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";
import { collections } from "./firestoreSchema";

export function subscribeToAuthState(
  onChange: (user: User | null) => void,
): () => void {
  if (!auth) {
    onChange(null);
    return () => undefined;
  }

  return onAuthStateChanged(auth, onChange);
}

export async function signInWithGoogle(): Promise<User> {
  if (!auth) {
    throw new Error("Firebase設定が見つかりません。.env.localを確認してください。");
  }

  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    throw new Error(getAuthErrorMessage(error));
  }
}

export async function createOrUpdateUserDocument(user: User): Promise<void> {
  try {
    await ensureUserDocument(user);
  } catch (error) {
    throw new Error(getFirestoreErrorMessage(error));
  }
}

export async function logoutFromFirebase(): Promise<void> {
  if (!auth) {
    return;
  }

  await signOut(auth);
}

async function ensureUserDocument(user: User): Promise<void> {
  if (!db) {
    throw new Error("Firestore設定が見つかりません。.env.localを確認してください。");
  }

  const userRef = doc(db, collections.users, user.uid);
  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    await setDoc(
      userRef,
      {
        name: user.displayName ?? "未設定",
        iconUrl: user.photoURL ?? "",
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    return;
  }

  await setDoc(userRef, {
    uid: user.uid,
    name: user.displayName ?? "未設定",
    iconUrl: user.photoURL ?? "",
    bio: "",
    skills: [],
    githubUrl: "",
    portfolioUrl: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return "ログインに失敗しました。もう一度お試しください。";
  }

  if (error.code === "auth/unauthorized-domain") {
    return "このURLがFirebase Authenticationの承認済みドメインに登録されていません。Firebase Consoleで localhost または 127.0.0.1 を追加してください。";
  }

  if (error.code === "auth/popup-closed-by-user") {
    return "Googleログイン画面が閉じられました。もう一度ログインを試してください。";
  }

  if (error.code === "auth/popup-blocked") {
    return "ブラウザにポップアップがブロックされました。このサイトのポップアップを許可してください。";
  }

  if (error.code === "auth/operation-not-allowed") {
    return "Firebase AuthenticationでGoogleログインが有効化されていません。Sign-in methodでGoogleを有効にしてください。";
  }

  return `ログインに失敗しました。${error.code}`;
}

function getFirestoreErrorMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return "Firestoreへのユーザー保存に失敗しました。";
  }

  if (error.code === "permission-denied") {
    return "Firestoreの権限でユーザー保存が拒否されました。Firestore Rulesを確認してください。";
  }

  if (error.code === "unavailable") {
    return "Firestoreに接続できませんでした。Firestore Databaseが作成済みか確認してください。";
  }

  return `Firestoreへのユーザー保存に失敗しました。${error.code}`;
}

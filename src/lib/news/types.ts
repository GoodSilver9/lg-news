/** 구글 뉴스에서 받아온 기사 한 건. 본문은 담지 않는다. */
export type Article = {
  readonly id: string;
  readonly title: string;
  readonly outlet: string;
  readonly url: string;
  /** 발행 시각(UTC 밀리초) */
  readonly publishedAt: number;
};

/** 같은 소식을 다룬 기사 묶음. */
export type Story = {
  /** 가장 먼저 나온 기사의 id. 새 기사가 붙어도 그대로지만, 그 첫 기사가 피드에서 빠지면 바뀐다. */
  readonly id: string;
  /** 가장 최근에 올라온 기사 */
  readonly lead: Article;
  /** 대표 기사를 포함한 전체 기사. 최근 것이 먼저 온다. */
  readonly articles: readonly Article[];
  readonly firstAt: number;
  readonly latestAt: number;
};

export type FeedFailure = "network" | "blocked" | "empty";

export type NewsSnapshot =
  | {
      readonly ok: true;
      readonly companyId: string;
      readonly fetchedAt: number;
      readonly stories: readonly Story[];
      /** 7일치 피드를 받지 못해 지난 기사가 비어 있을 수 있다. */
      readonly pastMissing: boolean;
    }
  | {
      readonly ok: false;
      readonly companyId: string;
      readonly fetchedAt: number;
      readonly reason: FeedFailure;
    };

export type OkSnapshot = Extract<NewsSnapshot, { ok: true }>;

export type RefreshError = "unauthorized" | "bad-request" | "cooldown" | FeedFailure;

/** POST /api/refresh 의 응답 */
export interface RefreshResponse {
  readonly success: boolean;
  readonly data?: OkSnapshot;
  readonly error?: RefreshError;
  readonly meta?: { readonly retryAfterSeconds: number };
}

export type Company = {
  /** 주소에 쓰는 이름 */
  readonly id: string;
  readonly name: string;
  /** 구글 뉴스 검색어. OR 로 다른 표기를 이을 수 있다. */
  readonly query: string;
  /** 제목을 비교할 때 빼는 회사 표기 */
  readonly aliases: readonly string[];
  readonly isMain: boolean;
};

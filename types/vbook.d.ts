/**
 * Editor declarations for the vBook APIs used by the comnguoinovel pilot.
 * The engine contract lives in extension-api.md.
 */

/** vBook substitutes a literal filename with the script's contents before execution. */
declare function load(filename: string): void;

declare const Response: {
    /** Return the JSON response string. List scripts use data2 as a pagination token. */
    success(data: unknown, data2?: string): string;
    error(message: string): string;
};

interface VBookBlob {
    readonly size: number;
    readonly type: string;
    base64(): string;
}

declare const Blob: {
    fromBase64(base64: string, type: string): VBookBlob;
};

interface VBookFetchOptions {
    method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD" | "OPTIONS";
    headers?: Record<string, string>;
    body?: string | VBookBlob | Record<string, string | number | boolean>;
    queries?: Record<string, string>;
    /** Timeout in milliseconds. */
    timeout?: number;
    stream?: boolean;
}

interface VBookFetchResponse {
    readonly status: number;
    readonly statusText: string;
    readonly ok: boolean;
    readonly url: string;
    readonly headers: Record<string, string>;
    readonly request: { url: string; headers: Record<string, string> };
    header(name: string): string;
    text(charset?: string): string;
    /** The data shape depends on the remote endpoint, just as with JSON.parse. */
    json(): any;
    html(charset?: string): VBookHtmlElement;
    base64(): string;
    blob(): VBookBlob;
    readLine(): string | null;
}

/** Synchronous HTTP. Check ok before reading or parsing the body. */
declare function fetch(url: string, options?: VBookFetchOptions): VBookFetchResponse;

interface VBookHtmlElement {
    select(selector: string): VBookHtmlElements;
    text(): string;
    html(): string;
    attr(name: string): string;
    attributes(): Record<string, string>;
    remove(): void;
    toString(): string;
}

interface VBookHtmlElements {
    /** A missing index or match returns an empty element. */
    get(index: number): VBookHtmlElement;
    first(): VBookHtmlElement;
    last(): VBookHtmlElement;
    forEach(callback: (element: VBookHtmlElement) => void): void;
    map<T>(callback: (element: VBookHtmlElement) => T): T[];
    readonly length: number;
    size(): number;
    isEmpty(): boolean;
    text(): string;
    html(): string;
    attr(name: string): string;
    select(selector: string): VBookHtmlElements;
}

declare const Html: {
    parse(html: string): VBookHtmlElement;
};

interface VBookBrowser {
    launch(url: string, timeout?: number): VBookHtmlElement;
    /** The evaluated expression must return a string in the page context. */
    callJs(source: string, timeout?: number): VBookHtmlElement;
    /** Read a value stored by putVariable in the page context. */
    getVariable(name: string): string | undefined;
    close(): void;
}

declare const Engine: {
    newBrowser(): VBookBrowser;
};

interface VBookCryptoWordArray {
    toString(encoder?: VBookCryptoEncoder): string;
}

interface VBookCryptoEncoder {
    parse(text: string): VBookCryptoWordArray;
    stringify(value: VBookCryptoWordArray): string;
}

/** Available after loading the bundled crypto script. */
declare const CryptoJS: {
    enc: {
        Base64: VBookCryptoEncoder;
        Utf8: VBookCryptoEncoder;
    };
    AES: {
        decrypt(ciphertext: string, passphrase: string): VBookCryptoWordArray;
    };
};

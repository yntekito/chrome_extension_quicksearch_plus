// background.js - QuickSearch Plus バックグラウンドスクリプト
console.log('QuickSearch Plus: Service Worker が読み込まれました');

// Service Worker のライフサイクル管理
self.addEventListener('install', (event) => {
  console.log('QuickSearch Plus: Service Worker インストール中');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('QuickSearch Plus: Service Worker アクティベート中');
  event.waitUntil(
    clients.claim().then(() => {
      createContextMenus();
    })
  );
});

// 拡張機能インストール・更新時の処理
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('QuickSearch Plus: onInstalled イベント', details.reason);
  
  try {
    // デフォルト設定の保存
    const existingSettings = await chrome.storage.sync.get('searchSetting');
    if (!existingSettings.searchSetting) {
      await chrome.storage.sync.set({
        searchSetting: {
          title: "Google検索",
          url: "https://www.google.com/search?q="
        }
      });
      console.log('QuickSearch Plus: デフォルト設定を保存しました');
    }
    
    // コンテキストメニューの作成
    await createContextMenus();
    
  } catch (error) {
    console.error('QuickSearch Plus: 初期化エラー:', error);
  }
});

// 拡張機能アイコンクリック時の処理（Service Worker起動トリガー）
chrome.action.onClicked.addListener((tab) => {
  console.log('QuickSearch Plus: アイコンがクリックされました');
  createContextMenus();
});

// ストレージ変更時の処理
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.searchSetting) {
    console.log('QuickSearch Plus: 設定が変更されました');
    createContextMenus();
  }
});

// コンテキストメニューを作成する関数
async function createContextMenus() {
  try {
    console.log('QuickSearch Plus: コンテキストメニューを作成中...');
    
    // 既存メニューの削除（エラーを無視）
    try {
      await new Promise(resolve => {
        chrome.contextMenus.removeAll(() => {
          console.log('QuickSearch Plus: 既存メニューを削除しました');
          resolve();
        });
      });
    } catch (e) {
      console.log('QuickSearch Plus: メニュー削除をスキップしました');
    }
    
    // 設定の取得
    const result = await chrome.storage.sync.get('searchSetting');
    const searchSetting = result.searchSetting || {
      title: "Google検索",
      url: "https://www.google.com/search?q="
    };
    
    console.log('QuickSearch Plus: 現在の設定:', searchSetting);
    
    // メニュー作成のヘルパー関数
    const createMenuItem = (options) => {
      return new Promise((resolve, reject) => {
        chrome.contextMenus.create(options, () => {
          if (chrome.runtime.lastError) {
            console.error(`メニュー作成エラー (${options.id}):`, chrome.runtime.lastError.message);
            reject(chrome.runtime.lastError);
          } else {
            console.log(`メニュー作成成功: ${options.title}`);
            resolve();
          }
        });
      });
    };
    
    // 選択テキスト用メニュー
    await createMenuItem({
      id: "customSearch",
      title: searchSetting.title,
      contexts: ["selection"]
    });
    
    // 7桁数字検索用メニュー
    await createMenuItem({
      id: "searchSevenDigits",
      title: "ページ内の7桁数字を検索",
      contexts: ["page"]
    });
    
    console.log('QuickSearch Plus: コンテキストメニューの作成が完了しました');
    
  } catch (error) {
    console.error('QuickSearch Plus: コンテキストメニュー作成でエラーが発生:', error);
    
    // フォールバック: 基本メニューのみ作成
    try {
      chrome.contextMenus.create({
        id: "basicSearch",
        title: "QuickSearch",
        contexts: ["selection"]
      }, () => {
        if (!chrome.runtime.lastError) {
          console.log('QuickSearch Plus: 基本メニューを作成しました');
        }
      });
    } catch (fallbackError) {
      console.error('QuickSearch Plus: フォールバック作成も失敗:', fallbackError);
    }
  }
}

// コンテキストメニュークリック時の処理
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  try {
    console.log('QuickSearch Plus: メニューをクリックしました:', info.menuItemId);
    
    // 設定の取得
    const result = await chrome.storage.sync.get('searchSetting');
    const searchSetting = result.searchSetting || {
      title: "Google検索",
      url: "https://www.google.com/search?q="
    };
    
    if (info.menuItemId === 'customSearch' || info.menuItemId === 'basicSearch') {
      // 通常の検索（選択テキスト）
      const selectedText = info.selectionText || '';
      console.log('QuickSearch Plus: 選択テキスト検索:', selectedText);
      
      if (selectedText.trim()) {
        const searchUrl = searchSetting.url + encodeURIComponent(selectedText);
        await chrome.tabs.create({
          url: searchUrl,
          active: false
        });
        console.log('QuickSearch Plus: 検索タブを作成しました');
      }
      
    } else if (info.menuItemId === 'searchSevenDigits') {
      // 7桁数字検索
      console.log('QuickSearch Plus: 7桁数字検索を開始');
      
      try {
        if (!tab || !tab.id) {
          console.error('QuickSearch Plus: 無効なタブ');
          return;
        }
        
        // コンテンツスクリプトに検索を依頼
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'findSevenDigitNumbers'
        });
        
        console.log('QuickSearch Plus: 7桁数字検索結果:', response);
        
        if (response && response.success) {
          const numbers = response.numbers;
          
          if (numbers.length === 0) {
            // 見つからない場合の通知
            chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: () => alert('このページには7桁の数字が見つかりませんでした。')
            }).catch(e => console.error('通知スクリプトエラー:', e));
            return;
          }
          
          // 見つかった数字で検索を実行
          console.log(`QuickSearch Plus: ${numbers.length}個の7桁数字を発見:`, numbers);
          
          for (let i = 0; i < numbers.length; i++) {
            setTimeout(async () => {
              const searchUrl = searchSetting.url + encodeURIComponent(numbers[i]);
              await chrome.tabs.create({
                url: searchUrl,
                active: false
              });
            }, i * 500); // 0.5秒間隔
          }
          
          // 結果通知
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: (count, numbersList) => {
              alert(`${count}個の7桁数字を見つけました:\n${numbersList}\n\n各数字で検索を開始します。`);
            },
            args: [numbers.length, numbers.join(', ')]
          }).catch(e => console.error('結果通知エラー:', e));
          
        } else {
          // エラー通知
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => alert('7桁数字の検索でエラーが発生しました。')
          }).catch(e => console.error('エラー通知失敗:', e));
        }
        
      } catch (error) {
        console.error('QuickSearch Plus: 7桁数字検索でエラー:', error);
        
        try {
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => alert('7桁数字検索機能を利用できません。ページを再読み込みしてお試しください。')
          });
        } catch (scriptError) {
          console.error('QuickSearch Plus: エラー通知も失敗:', scriptError);
        }
      }
    }
    
  } catch (error) {
    console.error('QuickSearch Plus: メニュークリック処理でエラー:', error);
  }
});

// Service Worker の生存維持（Edge対応）
let keepAliveTimer;
function keepServiceWorkerAlive() {
  keepAliveTimer = setInterval(() => {
    console.log('QuickSearch Plus: Service Worker 生存確認');
  }, 25000);
}

// 起動時に生存維持を開始
keepServiceWorkerAlive();
// background.js - バックグラウンドスクリプト

// 拡張機能インストール時の初期設定
chrome.runtime.onInstalled.addListener(() => {
  // デフォルトのURL設定を保存（1個のみ）
  chrome.storage.sync.set({
    searchSetting: {
      title: "Google検索",
      url: "https://www.google.com/search?q="
    }
  });
  
  // コンテキストメニューを作成
  createContextMenus();
});

// ストレージが変更された時にメニューを更新
chrome.storage.onChanged.addListener(() => {
  createContextMenus();
});

// コンテキストメニューを作成する関数
async function createContextMenus() {
  // 既存のメニューをクリア
  await chrome.contextMenus.removeAll();
  
  // 設定を取得
  const result = await chrome.storage.sync.get('searchSetting');
  const searchSetting = result.searchSetting;
  
  if (searchSetting) {
    // 直接メニューアイテムを作成（階層化なし）
    chrome.contextMenus.create({
      id: "customSearch",
      title: searchSetting.title,
      contexts: ["selection"]
    });
  }
}

// コンテキストメニューがクリックされた時の処理
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'customSearch') {
    // 設定を取得
    const result = await chrome.storage.sync.get('searchSetting');
    const searchSetting = result.searchSetting;
    
    if (searchSetting) {
      const selectedText = info.selectionText;
      const searchUrl = searchSetting.url + encodeURIComponent(selectedText);
      
      // 新しいタブでURLを開く（現在のタブにフォーカスを残す）
      chrome.tabs.create({
        url: searchUrl,
        active: false  // バックグラウンドで開く
      });
    }
  }
});
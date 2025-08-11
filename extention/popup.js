// popup.js - QuickSearch Plus 設定画面スクリプト
console.log('QuickSearch Plus: 設定画面が読み込まれました');

// DOM読み込み完了時の初期化
document.addEventListener('DOMContentLoaded', async function() {
  console.log('QuickSearch Plus: 設定画面の初期化を開始');
  
  // 設定を読み込んで表示
  await loadSettings();
  
  // イベントリスナーを設定
  setupEventListeners();
  
  console.log('QuickSearch Plus: 設定画面の初期化が完了');
});

// 設定を読み込む関数
async function loadSettings() {
  try {
    console.log('QuickSearch Plus: 設定を読み込み中...');
    
    const result = await chrome.storage.sync.get('searchSetting');
    const searchSetting = result.searchSetting || {
      title: "Google検索",
      url: "https://www.google.com/search?q="
    };
    
    console.log('QuickSearch Plus: 読み込んだ設定:', searchSetting);
    
    // フォームに値を設定
    const titleInput = document.getElementById('titleInput');
    const urlInput = document.getElementById('urlInput');
    
    if (titleInput && urlInput) {
      titleInput.value = searchSetting.title;
      urlInput.value = searchSetting.url;
      console.log('QuickSearch Plus: フォームに設定を反映しました');
    }
    
  } catch (error) {
    console.error('QuickSearch Plus: 設定読み込みエラー:', error);
    showMessage('設定の読み込みに失敗しました', 'error');
  }
}

// イベントリスナーを設定する関数
function setupEventListeners() {
  const titleInput = document.getElementById('titleInput');
  const urlInput = document.getElementById('urlInput');
  
  if (!titleInput || !urlInput) {
    console.error('QuickSearch Plus: フォーム要素が見つかりません');
    return;
  }
  
  // リアルタイム保存（入力時）
  titleInput.addEventListener('input', function() {
    console.log('QuickSearch Plus: タイトルが変更されました:', this.value);
    saveSettings();
  });
  
  urlInput.addEventListener('input', function() {
    console.log('QuickSearch Plus: URLが変更されました:', this.value);
    saveSettings();
  });
  
  // フォーカスが離れた時の保存確認
  titleInput.addEventListener('blur', function() {
    showMessage('設定を保存しました');
  });
  
  urlInput.addEventListener('blur', function() {
    showMessage('設定を保存しました');
  });
  
  console.log('QuickSearch Plus: イベントリスナーを設定しました');
}

// 設定を保存する関数
async function saveSettings() {
  try {
    const titleInput = document.getElementById('titleInput');
    const urlInput = document.getElementById('urlInput');
    
    if (!titleInput || !urlInput) {
      console.error('QuickSearch Plus: フォーム要素が見つかりません');
      return;
    }
    
    const searchSetting = {
      title: titleInput.value.trim() || "Google検索",
      url: urlInput.value.trim() || "https://www.google.com/search?q="
    };
    
    await chrome.storage.sync.set({ searchSetting });
    console.log('QuickSearch Plus: 設定を保存しました:', searchSetting);
    
  } catch (error) {
    console.error('QuickSearch Plus: 設定保存エラー:', error);
    showMessage('設定の保存に失敗しました', 'error');
  }
}

// メッセージを表示する関数
function showMessage(text, type = 'success') {
  // 既存のメッセージがあれば削除
  const existingMessage = document.querySelector('.save-message');
  if (existingMessage) {
    existingMessage.remove();
  }
  
  // 新しいメッセージを作成
  const message = document.createElement('div');
  message.className = 'save-message';
  message.textContent = type === 'success' ? '✓ ' + text : '⚠ ' + text;
  
  if (type === 'error') {
    message.style.background = '#dc3545';
  }
  
  document.body.appendChild(message);
  
  // 3秒後に自動削除
  setTimeout(() => {
    if (message && message.parentNode) {
      message.remove();
    }
  }, 3000);
  
  console.log(`QuickSearch Plus: メッセージを表示: ${text}`);
}

// デバッグ用関数（グローバルに公開）
window.debugQuickSearch = {
  // 現在の設定を表示
  showSettings: async function() {
    const result = await chrome.storage.sync.get('searchSetting');
    console.log('QuickSearch Plus: 現在の設定:', result.searchSetting);
    return result.searchSetting;
  },
  
  // 設定をリセット
  resetSettings: async function() {
    await chrome.storage.sync.set({
      searchSetting: {
        title: "Google検索",
        url: "https://www.google.com/search?q="
      }
    });
    console.log('QuickSearch Plus: 設定をリセットしました');
    await loadSettings();
  },
  
  // 拡張機能の状態を確認
  checkStatus: function() {
    console.log('QuickSearch Plus: 拡張機能の状態');
    console.log('- Chrome API利用可能:', typeof chrome !== 'undefined');
    console.log('- Storage API利用可能:', typeof chrome.storage !== 'undefined');
    console.log('- Runtime API利用可能:', typeof chrome.runtime !== 'undefined');
    console.log('- ContextMenus API利用可能:', typeof chrome.contextMenus !== 'undefined');
  },
  
  // コンテキストメニューの再作成をトリガー
  recreateMenus: function() {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ action: 'recreateMenus' });
      console.log('QuickSearch Plus: メニュー再作成をリクエストしました');
    }
  }
};
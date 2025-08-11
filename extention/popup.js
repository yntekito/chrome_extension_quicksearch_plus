// popup.js - ポップアップの制御スクリプト

document.addEventListener('DOMContentLoaded', function() {
  loadSettings();
});

// 設定を読み込んで表示
async function loadSettings() {
  const result = await chrome.storage.sync.get('searchSetting');
  const searchSetting = result.searchSetting || {
    title: "Google検索",
    url: "https://www.google.com/search?q="
  };
  
  displayUrl(searchSetting);
}

// URL設定を表示
function displayUrl(setting) {
  const urlList = document.getElementById('urlList');
  urlList.innerHTML = '';
  
  const urlItem = document.createElement('div');
  urlItem.className = 'url-item';
  
  urlItem.innerHTML = `
    <div class="url-header">
      <span class="url-title">検索エンジン名:</span>
    </div>
    <input type="text" id="titleInput" class="url-input" value="${escapeHtml(setting.title)}" 
           placeholder="例: Google検索" style="margin-bottom: 10px;">
    
    <div class="url-header">
      <span class="url-title">検索URL:</span>
    </div>
    <input type="text" id="urlInput" class="url-input" value="${escapeHtml(setting.url)}" 
           placeholder="例: https://www.google.com/search?q=">
    
    <div style="margin-top: 15px; padding: 10px; background: #e8f5e8; border-radius: 5px; font-size: 12px;">
      <strong>💡 ヒント:</strong> URLの末尾に検索語が自動で追加されます
    </div>
  `;
  
  urlList.appendChild(urlItem);
  
  // イベントリスナーを追加
  const titleInput = document.getElementById('titleInput');
  const urlInput = document.getElementById('urlInput');
  
  titleInput.addEventListener('input', function() {
    updateTitle(this.value);
  });
  
  titleInput.addEventListener('blur', function() {
    showSaveMessage();
  });
  
  urlInput.addEventListener('input', function() {
    updateUrl(this.value);
  });
  
  urlInput.addEventListener('blur', function() {
    showSaveMessage();
  });
}

// HTMLエスケープ関数
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// タイトルを更新
async function updateTitle(newTitle) {
  try {
    const result = await chrome.storage.sync.get('searchSetting');
    const searchSetting = result.searchSetting || {};
    
    searchSetting.title = newTitle;
    await chrome.storage.sync.set({ searchSetting });
    console.log('タイトル保存完了:', newTitle);
  } catch (error) {
    console.error('タイトル保存エラー:', error);
  }
}

// URL を更新
async function updateUrl(newUrl) {
  try {
    const result = await chrome.storage.sync.get('searchSetting');
    const searchSetting = result.searchSetting || {};
    
    searchSetting.url = newUrl;
    await chrome.storage.sync.set({ searchSetting });
    console.log('URL保存完了:', newUrl);
  } catch (error) {
    console.error('URL保存エラー:', error);
  }
}

// 保存完了メッセージを表示
function showSaveMessage() {
  // 既存のメッセージがあれば削除
  const existingMessage = document.getElementById('saveMessage');
  if (existingMessage) {
    existingMessage.remove();
  }
  
  // 保存完了メッセージを表示
  const message = document.createElement('div');
  message.id = 'saveMessage';
  message.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: #4CAF50;
    color: white;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 12px;
    z-index: 1000;
  `;
  message.textContent = '✓ 保存しました';
  document.body.appendChild(message);
  
  // 2秒後にメッセージを削除
  setTimeout(() => {
    if (message && message.parentNode) {
      message.remove();
    }
  }, 2000);
}

// グローバル関数として定義（不要になったが念のため残す）
window.updateTitle = updateTitle;
window.updateUrl = updateUrl;

// デバッグ用：現在の設定を確認する関数
async function checkCurrentSettings() {
  const result = await chrome.storage.sync.get('searchSetting');
  console.log('現在の設定:', result.searchSetting);
}

// デバッグ用関数をグローバルに
window.checkCurrentSettings = checkCurrentSettings;
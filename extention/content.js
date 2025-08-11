// content.js - QuickSearch Plus コンテンツスクリプト
console.log('QuickSearch Plus: コンテンツスクリプトが読み込まれました');

// ページ内から7桁の連続する数字を検索する関数
function findSevenDigitNumbers() {
  try {
    console.log('QuickSearch Plus: 7桁数字の検索を開始');
    
    // 検索対象から除外するタグ
    const excludeTags = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'HEAD']);
    
    // ページ内のすべてのテキストノードを取得
    const walker = document.createTreeWalker(
      document.body || document.documentElement,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          // 親要素が除外対象でないかチェック
          const parent = node.parentElement;
          if (parent && excludeTags.has(parent.tagName.toUpperCase())) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // 空のテキストノードは除外
          if (!node.textContent.trim()) {
            return NodeFilter.FILTER_REJECT;
          }
          
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );
    
    const sevenDigitNumbers = new Set(); // 重複を除去
    let node;
    let processedNodes = 0;
    
    // すべてのテキストノードを調査
    while (node = walker.nextNode()) {
      const text = node.textContent;
      processedNodes++;
      
      // 7桁の連続した数字を正規表現で検索
      // \b は単語境界を表し、前後に数字がないことを保証
      const matches = text.match(/\b\d{7}\b/g);
      
      if (matches) {
        matches.forEach(match => {
          sevenDigitNumbers.add(match);
          console.log('QuickSearch Plus: 7桁数字を発見:', match);
        });
      }
    }
    
    const results = Array.from(sevenDigitNumbers);
    console.log(`QuickSearch Plus: ${processedNodes}個のテキストノードを処理し、${results.length}個の7桁数字を発見`);
    
    return results;
    
  } catch (error) {
    console.error('QuickSearch Plus: 7桁数字検索でエラー:', error);
    return [];
  }
}

// バックグラウンドスクリプトからのメッセージを処理
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('QuickSearch Plus: メッセージを受信:', request);
  
  if (request.action === 'findSevenDigitNumbers') {
    try {
      const numbers = findSevenDigitNumbers();
      
      const response = {
        success: true,
        numbers: numbers,
        count: numbers.length,
        url: window.location.href
      };
      
      console.log('QuickSearch Plus: 検索結果を返送:', response);
      sendResponse(response);
      
    } catch (error) {
      console.error('QuickSearch Plus: メッセージ処理でエラー:', error);
      sendResponse({
        success: false,
        error: error.message,
        url: window.location.href
      });
    }
  }
  
  // 非同期レスポンスを示すため true を返す
  return true;
});

// デバッグ用: ページの基本情報をログ出力
console.log('QuickSearch Plus: ページ情報', {
  url: window.location.href,
  title: document.title,
  readyState: document.readyState
});

// ページが完全に読み込まれた後に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    console.log('QuickSearch Plus: DOM読み込み完了');
  });
} else {
  console.log('QuickSearch Plus: 既にDOM読み込み完了済み');
}
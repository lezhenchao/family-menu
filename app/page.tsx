'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type MenuItem = { id: string; name: string; category: string; image_url: string };
type CartItem = MenuItem & { qty: number; note: string };

export default function FamilyOrderPage() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase
      .from('menus')
      .select('*')
      .eq('is_available', true)
      .then(({ data }) => {
        if (data) setMenus(data);
      });
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1, note: '' }];
    });
  };

  const updateNote = (id: string, note: string) => {
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, note } : i)));
  };

  const submitOrder = async () => {
    if (!customerName.trim()) return alert('请先输入你的名字或称呼（如：爸爸）');
    if (cart.length === 0) return;

    setSubmitting(true);
    const { error } = await supabase.from('orders').insert({
      customer_name: customerName.trim(),
      items: cart.map(({ name, qty, note }) => ({ name, qty, note })),
    });
    setSubmitting(false);

    if (!error) {
      alert('下单成功！厨房已收到菜单~');
      setCart([]);
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50 pb-36 p-4">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">🏠 家庭私房菜点餐</h1>

      <div className="mb-4">
        <input
          type="text"
          placeholder="请输入点餐人（如：妈妈、哥哥）"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="w-full p-3 rounded-xl border border-gray-200 bg-white shadow-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {menus.map((item) => (
          <div key={item.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col">
            <img src={item.image_url} alt={item.name} className="h-28 w-full object-cover" />
            <div className="p-2.5 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-xs text-orange-500 font-medium">{item.category}</span>
                <h2 className="font-semibold text-gray-800">{item.name}</h2>
              </div>
              <button
                onClick={() => addToCart(item)}
                className="mt-2 w-full bg-orange-500 text-white text-sm py-1.5 rounded-lg active:bg-orange-600"
              >
                + 加入点菜单
              </button>
            </div>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 max-w-md mx-auto">
          <div className="max-h-40 overflow-y-auto space-y-2 mb-3">
            {cart.map((c) => (
              <div key={c.id} className="flex flex-col text-sm border-b pb-2">
                <div className="flex justify-between font-medium">
                  <span>{c.name} × {c.qty}</span>
                  <button
                    onClick={() => setCart(cart.filter((i) => i.id !== c.id))}
                    className="text-red-500 text-xs"
                  >
                    删除
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="口味备注（如：少盐、微辣）"
                  value={c.note}
                  onChange={(e) => updateNote(c.id, e.target.value)}
                  className="mt-1 text-xs p-1.5 bg-gray-100 rounded"
                />
              </div>
            ))}
          </div>
          <button
            onClick={submitOrder}
            disabled={submitting}
            className="w-full bg-green-600 text-white font-bold py-3 rounded-xl"
          >
            {submitting ? '正在通知厨房...' : `确认下单（共 ${cart.reduce((s, i) => s + i.qty, 0)} 道菜）`}
          </button>
        </div>
      )}
    </div>
  );
}

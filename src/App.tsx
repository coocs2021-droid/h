import React, { useState, useMemo, useEffect } from "react";
import { 
  ShoppingBag, 
  Trash2, 
  Phone, 
  Search, 
  ChevronRight, 
  X, 
  Check, 
  Plus, 
  Minus, 
  AlertCircle, 
  Info, 
  Printer, 
  TrendingUp, 
  Smartphone, 
  Car, 
  Lightbulb, 
  Heart,
  CheckCircle2,
  Share2,
  Settings,
  RotateCcw,
  Sparkles,
  UploadCloud
} from "lucide-react";
import { PRODUCTS, Product } from "./data";

export default function App() {
  // Products management
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("VERTEX_PRODUCTS_LIST_V8");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Sync with the updated PRODUCTS catalog to immediately apply new details/images
          const mapped = parsed.map(p => {
            const latest = PRODUCTS.find(cat => cat.id === p.id);
            return latest ? latest : p;
          });
          
          // Filter to strictly keep active IDs or any custom newly-added products (id > 1000)
          const activeIds = [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67];
          const result = mapped.filter(p => activeIds.includes(p.id) || p.id > 1000);
          
          // Guarantee all catalog items are present in state
          activeIds.forEach(id => {
            if (!result.some(p => p.id === id)) {
              const matchedProd = PRODUCTS.find(p => p.id === id);
              if (matchedProd) result.push(matchedProd);
            }
          });
          return result;
        }
      } catch (e) {
        // empty
      }
    }
    // Default to active product IDs
    const activeIds = [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67];
    return PRODUCTS.filter(p => activeIds.includes(p.id));
  });

  // Save to storage
  useEffect(() => {
    localStorage.setItem("VERTEX_PRODUCTS_LIST_V8", JSON.stringify(products));
  }, [products]);

  // Admin controls
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "phone" as 'phone' | 'car' | 'lighting' | 'trends',
    price: "",
    originalPrice: "",
    image: "",
    description: "",
    features: "أصلي 100%,شحن مجاني وسريع",
    specs: "الموديل: 2026\nبلد المنشأ: مستورد"
  });

  // State Management
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [activeCategory, setActiveCategory] = useState<'all' | 'phone' | 'car' | 'lighting' | 'trends'>('all');
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [selectedDetailProduct, setSelectedDetailProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [likedProducts, setLikedProducts] = useState<number[]>([]);
  
  // Checkout Form State
  const [checkoutForm, setCheckoutForm] = useState({
    name: "",
    phone: "0540365657", // Filled with contact as a helpful placeholder or starting point
    city: "",
    address: "",
    cardNumber: "",
    cardExpiry: "",
    cardCVV: ""
  });
  
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'cod' | 'apple-pay' | 'google-pay' | 'mada' | 'credit-card' | 'tabby' | 'tamara' | 'company'>('cod');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutSuccessInvoice, setCheckoutSuccessInvoice] = useState<{
    orderId: string;
    items: { product: Product; quantity: number }[];
    total: number;
    form: typeof checkoutForm;
    date: string;
  } | null>(null);

  // Scroll to products helper
  const scrollToProducts = () => {
    const el = document.getElementById("catalog-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Toggle Like Product
  const toggleLike = (id: number) => {
    setLikedProducts(prev => 
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    );
  };

  // Add to Cart
  const addToCart = (product: Product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    
    // Toast notification style (can show visual sign)
    // Auto-open cart for premium feel or let user know
  };

  // Update Cart Quantity
  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return { ...item, quantity: newQty < 1 ? 1 : newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  // Remove from Cart
  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  // Clear Cart
  const clearCart = () => {
    setCart([]);
  };

  // Product Admin Actions list
  const deleteProduct = (id: number) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    // also remove from cart
    setCart(prev => prev.filter(item => item.product.id !== id));
    if (selectedDetailProduct?.id === id) {
      setSelectedDetailProduct(null);
    }
  };

  const clearAllProducts = () => {
    setProducts([]);
    setCart([]);
    setSelectedDetailProduct(null);
  };

  const importNewProducts = () => {
    const activeIds = [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67];
    setProducts(PRODUCTS.filter(p => activeIds.includes(p.id)));
  };

  const importFullCatalog = () => {
    const activeIds = [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67];
    setProducts(PRODUCTS.filter(p => activeIds.includes(p.id)));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setNewProduct(prev => ({ ...prev, image: reader.result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setNewProduct(prev => ({ ...prev, image: reader.result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.image) {
      alert("الرجاء تعبئة الحقول الأساسية وتوفير صورة للمنتج (بالرفع المباشر أو بإدراج رابط).");
      return;
    }

    const featuresArr = newProduct.features.split(",")
      .map(f => f.trim())
      .filter(Boolean);

    const specsObj: { [key: string]: string } = {};
    newProduct.specs.split("\n").forEach(line => {
      const idx = line.indexOf(":");
      if (idx > -1) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k && v) specsObj[k] = v;
      }
    });

    const addedProduct: Product = {
      id: Date.now(),
      name: newProduct.name,
      category: newProduct.category,
      categoryName: newProduct.category === 'phone' ? 'إكسسوارات الجوالات' : newProduct.category === 'car' ? 'إكسسوارات السيارات' : newProduct.category === 'lighting' ? 'إضاءات مكتبية' : 'أشياء ترند',
      price: parseFloat(newProduct.price),
      originalPrice: newProduct.originalPrice ? parseFloat(newProduct.originalPrice) : undefined,
      image: newProduct.image,
      description: newProduct.description || "لا يوجد وصف لهذا المنتج المخصص حالياً.",
      features: featuresArr.length > 0 ? featuresArr : ["جودة أصلية ممتازة", "ضمان متجر VERTEX الرفيع"],
      specs: Object.keys(specsObj).length > 0 ? specsObj : { "العلامة التجارية": "VERTEX", "الضمان": "سنتين" }
    };

    setProducts(prev => [addedProduct, ...prev]);
    setIsAddOpen(false);
    
    // Reset form
    setNewProduct({
      name: "",
      category: "phone",
      price: "",
      originalPrice: "",
      image: "",
      description: "",
      features: "أصلي 100%,شحن مجاني وسريع",
      specs: "الموديل: 2026\nبلد المنشأ: مستورد"
    });
  };

  // Filter & Search & Sort Products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const matchesSearch = p.name.includes(searchQuery) || 
                            p.description.includes(searchQuery) ||
                            p.categoryName.includes(searchQuery);
      return matchesCategory && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0; // default
    });
  }, [products, activeCategory, searchQuery, sortBy]);

  // Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cartSubtotal; // Can add tax/delivery if needed, keeping it straightforward and transparent
  }, [cartSubtotal]);

  // Handle Input Changes in Checkout
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCheckoutForm(prev => ({ ...prev, [name]: value }));
    
    // Clear error
    setCheckoutError(null);
  };

  // Real-time Credit Card checking rules
  useEffect(() => {
    if (selectedPaymentMethod === 'credit-card' && checkoutForm.cardNumber.trim().length > 0) {
      setCheckoutError("لا يمكنك فعل هذا الآن");
    } else if (selectedPaymentMethod !== 'credit-card' && selectedPaymentMethod !== 'cod') {
      setCheckoutError("عذراً، هذه طريقة الدفع غير مسموحة حالياً. الرجاء اختيار 'الدفع عند الاستلام' لإكمال طلبك بأمان.");
    } else {
      setCheckoutError(null);
    }
  }, [checkoutForm.cardNumber, selectedPaymentMethod]);

  // Handle Checkout Submit
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!checkoutForm.name.trim()) {
      setCheckoutError("يرجى إدخال الاسم بالكامل");
      return;
    }
    if (!checkoutForm.phone.trim()) {
      setCheckoutError("يرجى إدخال رقم الجوال للتواصل");
      return;
    }
    if (!checkoutForm.city.trim()) {
      setCheckoutError("يرجى تحديد المدينة");
      return;
    }
    if (!checkoutForm.address.trim()) {
      setCheckoutError("يرجى كتابة العنوان السكني بالتفصيل");
      return;
    }

    // Rules verification
    if (selectedPaymentMethod === 'credit-card') {
      setCheckoutError("لا يمكنك فعل هذا الآن");
      return;
    }

    if (selectedPaymentMethod !== 'cod') {
      setCheckoutError("طريقة الدفع هذه غير مسموحة. الرجاء اختيار الدفع عند الاستلام كونه الخيار الآمن والمتاح حالياً.");
      return;
    }

    // Cash on Delivery - SUCCESS!
    const randomId = "VTX-" + Math.floor(Math.random() * 900000 + 100000);
    const orderDate = new Date().toLocaleString("ar-SA", { timeZone: "Asia/Riyadh" });

    setCheckoutSuccessInvoice({
      orderId: randomId,
      items: [...cart],
      total: cartTotal,
      form: { ...checkoutForm },
      date: orderDate
    });

    // Clear state
    setCart([]);
    setIsCheckoutOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f4f4f4] text-black flex relative md:border-8 md:border-black" id="vertex-store-app">
      
      {/* Sidebar - Visible on large screens to display the artistic branding */}
      <aside className="hidden lg:flex w-24 bg-[#800000] flex-col items-center justify-between py-10 border-l-2 border-black select-none shrink-0 text-white">
        <div className="[writing-mode:vertical-rl] text-white text-5xl font-black tracking-tighter rotate-180 font-mono">VERTEX</div>
        <div className="flex flex-col gap-6">
          <div className="w-3 h-3 rounded-full bg-white opacity-50"></div>
          <div className="w-3 h-3 rounded-full bg-white"></div>
          <div className="w-3 h-3 rounded-full bg-white opacity-50"></div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        
        {/* 1. Header / Navigation Bar */}
        <header className="sticky top-0 z-40 bg-black text-white border-b-2 border-black transition-all duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            
            {/* Logo & Brand */}
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-none overflow-hidden border-2 border-white bg-[#800000] shadow-md">
                <img 
                  src="/src/assets/images/vertex_logo_1781042301601.png" 
                  alt="VERTEX Logo" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    // Fallback letter V
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div id="fallback-logo" className="absolute inset-0 flex items-center justify-center bg-[#800000] text-white font-black text-xl font-mono">
                  V
                </div>
              </div>
              
              <div className="flex flex-col">
                <span className="text-2xl font-black tracking-wider text-white font-mono">VERTEX</span>
                <span className="text-[10px] text-red-400 tracking-widest font-bold">أول صورة • قمة الابتكار</span>
              </div>
            </div>

            {/* Center navigation links */}
            <nav className="hidden md:flex items-center gap-1">
              <button 
                onClick={() => { setActiveCategory('all'); scrollToProducts(); }}
                className={`px-3 py-1.5 text-xs font-black transition-all border-2 ${activeCategory === 'all' ? 'bg-[#800000] text-white border-white' : 'text-slate-300 hover:text-white border-transparent hover:border-white'}`}
              >
                الكل (25 منتج)
              </button>
              <button 
                onClick={() => { setActiveCategory('phone'); scrollToProducts(); }}
                className={`px-3 py-1.5 text-xs font-black transition-all border-2 ${activeCategory === 'phone' ? 'bg-[#800000] text-white border-white' : 'text-slate-300 hover:text-white border-transparent hover:border-white'}`}
              >
                إكسسوارات جوالات
              </button>
              <button 
                onClick={() => { setActiveCategory('car'); scrollToProducts(); }}
                className={`px-3 py-1.5 text-xs font-black transition-all border-2 ${activeCategory === 'car' ? 'bg-[#800000] text-white border-white' : 'text-slate-300 hover:text-white border-transparent hover:border-white'}`}
              >
                إكسسوارات سيارات
              </button>
              <button 
                onClick={() => { setActiveCategory('lighting'); scrollToProducts(); }}
                className={`px-3 py-1.5 text-xs font-black transition-all border-2 ${activeCategory === 'lighting' ? 'bg-[#800000] text-white border-white' : 'text-slate-300 hover:text-white border-transparent hover:border-white'}`}
              >
                إضاءات مكتبية
              </button>
              <button 
                onClick={() => { setActiveCategory('trends'); scrollToProducts(); }}
                className={`px-3 py-1.5 text-xs font-black transition-all border-2 ${activeCategory === 'trends' ? 'bg-[#800000] text-white border-white' : 'text-slate-300 hover:text-white border-transparent hover:border-white'}`}
              >
                أشياء ترند
              </button>
            </nav>

            {/* Right section widgets */}
            <div className="flex items-center gap-4">
              {/* Contact number pill */}
              <a 
                href="https://wa.me/966540365657" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white hover:bg-gray-100 border-2 border-black px-4 py-2 text-black transition-all group shadow-sm font-bold"
                id="header-contact-btn"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs text-gray-800 font-black">اتصل بنا</span>
                <span className="text-xs text-black font-black tracking-wider font-mono">0540365657</span>
                <Phone className="w-3.5 h-3.5 text-[#800000]" />
              </a>

              {/* Cart Trigger */}
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative px-4 py-2 bg-[#800000] text-white font-bold border-2 border-white transition-all hover:bg-red-900 flex items-center gap-2"
                title="سلة المشتريات"
                id="header-cart-btn"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>السلة ({cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
              </button>

              {/* Admin Toggle */}
              <button 
                onClick={() => setIsAdminOpen(!isAdminOpen)}
                className={`p-2.5 transition-all border-2 border-white flex items-center justify-center cursor-pointer ${isAdminOpen ? 'bg-white text-black' : 'bg-[#800000] hover:bg-red-900 text-white'}`}
                title={isAdminOpen ? "إخفاء لوحة التحكم" : "إظهار لوحة التحكم"}
                id="header-admin-btn"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
            
          </div>
        </header>

      {/* 2. Brand Hero Section */}
      <section className="relative overflow-hidden bg-black text-white py-16 sm:py-24 border-b-2 border-black">
        {/* Abstract grids background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#333_1px,transparent_1px),linear-gradient(to_bottom,#333_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-25"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#800000] border-2 border-white text-white text-xs font-black mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            متجر VERTEX الرسمي المعتمد في المملكة 🇸🇦
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white mb-6">
            مـتـجـر <span className="text-white bg-[#800000] px-4 py-1 border-2 border-white font-mono tracking-widest leading-none">VERTEX</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed mb-8 font-medium">
            المنصة الأولى والأقوى لأحدث ترندات التقنية وإكسسوارات الجوالات وملحقات السيارات الذكية والإضاءات المكتبية الفاخرة. منتجات حقيقية عالية الجودة بمواصفات مطابقة 100٪.
          </p>

          {/* Quick Stats Banner - Stark graphic grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 max-w-4xl mx-auto mb-10 bg-white text-black border-2 border-black divide-x divide-x-reverse divide-y md:divide-y-0 divide-black brutal-shadow text-center">
            <div className="p-4 flex flex-col justify-center items-center">
              <div className="text-2xl font-black text-[#800000] font-mono">25</div>
              <div className="text-xs text-black mt-1 font-bold">منتجات وخمسة وعشرين فقط</div>
            </div>
            <div className="p-4 flex flex-col justify-center items-center">
              <div className="text-2xl font-black text-green-700 font-mono">100%</div>
              <div className="text-xs text-black mt-1 font-bold">دفع عند الاستلام وآمن</div>
            </div>
            <div className="p-4 flex flex-col justify-center items-center">
              <div className="text-2xl font-black text-black font-mono">24-48h</div>
              <div className="text-xs text-black mt-1 font-bold">شحن سريع لكافة المدن</div>
            </div>
            <div className="p-4 flex flex-col justify-center items-center">
              <div className="text-2xl font-black text-[#800000] font-mono">0540365657</div>
              <div className="text-xs text-black mt-1 font-bold">رقم الدعم الفني</div>
            </div>
          </div>

          {/* Primary CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={scrollToProducts}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#800000] hover:bg-white hover:text-black hover:border-black border-2 border-transparent text-white font-black transition-all brutal-shadow flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>تسوق المنتجات الآن</span>
              <ShoppingBag className="w-5 h-5" />
            </button>
          </div>

        </div>

        {/* Diagonal border accent */}
        <div className="absolute bottom-0 right-0 left-0 h-0.5 bg-black"></div>
      </section>

      {/* 3. Filtering and Catalog section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="catalog-section">

        {/* VERTEX Control Panel Banner */}
        {isAdminOpen && (
          <div className="bg-[#fdf6e2] border-2 border-black p-5 mb-8 flex flex-col md:flex-row items-center justify-between gap-5 brutal-shadow rounded-none text-right">
            <div className="flex items-center gap-3 self-center md:self-start">
              <div className="p-2 bg-[#800000] text-white border-2 border-black">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-black">لوحة تحكم وإدارة المعروضات الفورية (VERTEX Panel)</h3>
                <p className="text-xs text-gray-700 font-medium">تحكم في محتويات المتجر: احذف، أضف، أو استورد منتجات عالية الجودة.</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
              <button 
                onClick={() => setIsAddOpen(true)}
                className="px-4 py-2 bg-white hover:bg-green-100 text-black font-black text-xs border-2 border-black transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>➕ إضافة منتج جديد</span>
              </button>
              <button 
                onClick={clearAllProducts}
                className="px-4 py-2 bg-red-100 text-red-800 font-black text-xs border-2 border-black hover:bg-red-600 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>🗑️ حذف كافة المنتجات ({products.length})</span>
              </button>
              <button 
                onClick={importNewProducts}
                className="px-4 py-2 bg-[#800000] text-white font-black text-xs border-2 border-black hover:bg-black transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span>⚡ شحن المنتجات المحددة (6)</span>
              </button>
            </div>
          </div>
        )}
        
        {/* Filter Toolbar */}
        <div className="bg-white border-2 border-black p-6 mb-10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6 brutal-shadow">
          {/* Categories Tab selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
            <button 
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${activeCategory === 'all' ? 'bg-[#800000] text-white' : 'bg-white text-black hover:bg-gray-100'}`}
            >
              <span>الكل</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-black text-white rounded-none font-mono">
                {products.length}
              </span>
            </button>
            <button 
              onClick={() => setActiveCategory('phone')}
              className={`px-4 py-2 text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${activeCategory === 'phone' ? 'bg-[#800000] text-white' : 'bg-white text-black hover:bg-gray-100'}`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>إكسسوارات جوالات</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-black text-white rounded-none font-mono">
                {products.filter(p => p.category === 'phone').length}
              </span>
            </button>
            <button 
              onClick={() => setActiveCategory('car')}
              className={`px-4 py-2 text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${activeCategory === 'car' ? 'bg-[#800000] text-white' : 'bg-white text-black hover:bg-gray-100'}`}
            >
              <Car className="w-3.5 h-3.5" />
              <span>إكسسوارات سيارات</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-black text-white rounded-none font-mono">
                {products.filter(p => p.category === 'car').length}
              </span>
            </button>
            <button 
              onClick={() => setActiveCategory('lighting')}
              className={`px-4 py-2 text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${activeCategory === 'lighting' ? 'bg-[#800000] text-white' : 'bg-white text-black hover:bg-gray-100'}`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>إضاءات مكتبية</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-black text-white rounded-none font-mono">
                {products.filter(p => p.category === 'lighting').length}
              </span>
            </button>
            <button 
              onClick={() => setActiveCategory('trends')}
              className={`px-4 py-2 text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${activeCategory === 'trends' ? 'bg-[#800000] text-white' : 'bg-white text-black hover:bg-gray-100'}`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>أشياء ترند</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-black text-white rounded-none font-mono">
                {products.filter(p => p.category === 'trends').length}
              </span>
            </button>
          </div>

          {/* Right Inputs (Search & Sort) */}
          <div className="flex flex-col sm:flex-row items-center gap-4 flex-1 lg:max-w-md lg:justify-end">
            {/* Search Input */}
            <div className="relative w-full sm:flex-1">
              <input 
                type="text" 
                placeholder="ابحث عن منتج، ميزة أو مواصفة..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border-2 border-black focus:border-[#800000] py-2.5 pr-10 pl-4 text-xs sm:text-sm text-black placeholder-gray-500 outline-none transition-all text-right"
              />
              <Search className="absolute right-3.5 top-3.5 w-4.5 h-4.5 text-black pointer-events-none" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute left-3 top-3 p-0.5 text-white bg-black hover:bg-gray-800"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full sm:w-auto bg-white border-2 border-black px-4 py-2.5 text-xs sm:text-sm font-bold outline-none text-black focus:border-[#800000] text-right"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>

        {/* Active Filters Summary */}
        {(searchQuery || activeCategory !== 'all') && (
          <div className="text-sm text-black mb-6 flex items-center justify-between bg-white border border-black p-3 brutal-shadow">
            <div className="flex items-center gap-2">
              <span className="font-bold">الفلترة النشطة:</span>
              {activeCategory !== 'all' && (
                <span className="px-3 py-1 bg-[#800000] text-white text-xs font-black">
                  دائرة: {activeCategory === 'phone' ? 'إكسسوارات جوالات' : activeCategory === 'car' ? 'إكسسوارات سيارات' : activeCategory === 'lighting' ? 'إضاءات مكتبية' : 'أشياء ترند'}
                </span>
              )}
              {searchQuery && (
                <span className="px-3 py-1 bg-black text-white text-xs font-black">
                  بحث: "{searchQuery}"
                </span>
              )}
              <span className="text-gray-700 font-medium">• عثرنا على {filteredProducts.length} من أصل {products.length} منتج</span>
            </div>
            
            <button 
              onClick={() => { setActiveCategory('all'); setSearchQuery(""); setSortBy('default'); }}
              className="text-xs text-[#800000] hover:underline font-black"
            >
              إعادة تهيئة الفلاتر
            </button>
          </div>
        )}

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-20 bg-amber-50/40 border-2 border-black brutal-shadow mb-12">
            <Trash2 className="w-14 h-14 text-red-700 mx-auto mb-4" />
            <h3 className="text-xl font-black text-black mb-2">تم تفريغ كافة المنتجات بنجاح {`🗑️`}</h3>
            <p className="text-gray-700 text-sm max-w-lg mx-auto font-medium mb-6 px-4 leading-relaxed">
              لقد قمت بحذف المعروضات من المتجر. يمكنك فوراً إعادة شحن المتجر بالمنتجات الستة الرائعة المحددة (مصباح الاستشعار، كابل الشحن بالواط الرقمي، المصباح المكتبي بمقعد الشاحن اللاسلكي، بنك طاقة مومكس المغناطيسي، شريط إضاءة السيارة التفاعلي، والمصنع المكتبي الأسود القابل للطي مع الشاحن السريع) لعرضهم مجدداً.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4 max-w-xl mx-auto">
              <button 
                onClick={importNewProducts}
                className="w-full px-5 py-3 bg-[#800000] text-white text-xs sm:text-sm font-black border-2 border-black transition-all cursor-pointer brutal-shadow hover:bg-black flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                <span>⚡ شحن المنتجات المحددة (6)</span>
              </button>
              <button 
                onClick={() => setIsAddOpen(true)}
                className="w-full px-5 py-3 bg-white text-black text-xs sm:text-sm font-black border-2 border-black transition-all cursor-pointer brutal-shadow hover:bg-gray-100 flex items-center justify-center gap-1.5"
              >
                <span>➕ إضافة منتج يدوياً</span>
              </button>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white border-2 border-black brutal-shadow">
            <AlertCircle className="w-12 h-12 text-black mx-auto mb-4" />
            <h3 className="text-lg font-black text-black mb-2">عذراً، لم نعثر على نتائج موازية</h3>
            <p className="text-gray-700 text-sm max-w-sm mx-auto font-medium">
              تصفح باستخدام كلمات بحث أخرى أو قم بتغيير التصنيف لرؤية معروضات متجر فيرتكس.
            </p>
            <button 
              onClick={() => { setSearchQuery(""); setActiveCategory('all'); }}
              className="mt-6 px-6 py-2 bg-[#800000] text-white text-xs font-black border-2 border-black transition-all cursor-pointer brutal-shadow hover:bg-black"
            >
              استعراض كافة منتجات المتجر
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" id="products-grid-container">
            {filteredProducts.map((p) => {
              const isLiked = likedProducts.includes(p.id);
              const discountPercent = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : null;
              
              return (
                <div 
                  key={p.id}
                  className="bg-white border-2 border-black overflow-hidden flex flex-col transition-all duration-300 group brutal-shadow hover:-translate-y-1 hover:translate-x-1"
                  id={`product-card-${p.id}`}
                >
                  {/* Image wrapper */}
                  <div className="relative aspect-square w-full bg-gray-100 overflow-hidden border-b-2 border-black">
                    
                    <img 
                      src={p.image} 
                      alt={p.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />

                    {/* Tags at top */}
                    <div className="absolute top-3.5 right-3.5 flex flex-col gap-1.5 z-10">
                      <span className="px-2.5 py-1 bg-black text-white text-[10px] font-black border border-white">
                        {p.categoryName}
                      </span>
                      {discountPercent && (
                        <span className="px-2.5 py-1 bg-[#800000] text-white text-[10px] font-black border border-white self-start">
                          توفير {discountPercent}%
                        </span>
                      )}
                    </div>

                    {/* Like button */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleLike(p.id); }}
                      className="absolute top-3.5 left-3.5 p-2 bg-white rounded-none border-2 border-black hover:bg-gray-100 transition-all text-black group/like z-10"
                    >
                      <Heart className={`w-4 h-4 transition-transform group-hover/like:scale-110 ${isLiked ? 'fill-[#800000] text-[#800000]' : 'text-black'}`} />
                    </button>

                    {/* Fast info badge on price */}
                    <div className="absolute bottom-3.5 right-3.5 z-10">
                      <div className="flex items-baseline gap-1.5 bg-white border-2 border-black px-3 py-1.5">
                        <span className="text-lg font-black text-[#800000] font-mono">{p.price}</span>
                        <span className="text-[10px] text-black font-black">ر.س</span>
                        {p.originalPrice && (
                          <span className="text-xs text-gray-500 line-through font-mono mr-1">
                            {p.originalPrice} ر.س
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-5 flex-1 flex flex-col bg-white">
                    <h3 className="text-sm sm:text-base font-black text-black line-clamp-1 mb-2 group-hover:text-[#800000] transition-colors leading-relaxed">
                      {p.name}
                    </h3>

                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-4 flex-1">
                      {p.description}
                    </p>

                    {/* Micro Specifications List */}
                    <div className="mb-4 bg-gray-50 p-2.5 border border-black/30">
                      <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[10px] text-black">
                        {Object.entries(p.specs).slice(0, 2).map(([key, val]) => (
                          <div key={key} className="flex flex-col">
                            <span className="text-gray-500 text-[9px] font-bold">{key}</span>
                            <span className="text-black font-black text-[10px] truncate">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions Panel */}
                    <div className="flex items-center gap-2 mt-auto">
                      {/* Delete Product */}
                      {isAdminOpen && (
                        <button 
                          onClick={() => deleteProduct(p.id)}
                          className="p-2 bg-red-50 hover:bg-red-600 hover:text-white text-red-600 border-2 border-black transition-all flex items-center justify-center cursor-pointer active:scale-95"
                          title="حذف هذا المنتج من المعروضات"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* View details */}
                      <button 
                        onClick={() => setSelectedDetailProduct(p)}
                        className="p-2 sm:px-3 sm:py-2 bg-white hover:bg-gray-100 font-black text-xs text-black border-2 border-black transition-all whitespace-nowrap flex items-center gap-1 cursor-pointer"
                        title="تفاصيل وصور المنتج الكاملة"
                      >
                        <Info className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">المواصفات</span>
                      </button>

                      {/* Add to cart */}
                      <button 
                        onClick={() => addToCart(p, 1)}
                        className="flex-1 py-2 bg-[#800000] hover:bg-black text-white text-xs font-black border-2 border-black transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>أضف للسلة</span>
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* 4. Full Specifications & Product Details Modal Window */}
      {selectedDetailProduct && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto animate-fade-in"
          onClick={() => setSelectedDetailProduct(null)}
        >
          <div 
            className="bg-white border-2 border-black w-full max-w-4xl overflow-hidden brutal-shadow-lg relative max-h-[90vh] flex flex-col text-right leading-relaxed text-black"
            onClick={(e) => e.stopPropagation()}
            id="product-details-modal"
          >
            {/* Close button */}
            <button 
              onClick={() => setSelectedDetailProduct(null)}
              className="absolute top-4 left-4 p-2 bg-white hover:bg-gray-100 text-black rounded-none border-2 border-black transition-all z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="overflow-y-auto p-6 sm:p-8 flex flex-col md:flex-row gap-8">
              
              {/* Left Side: Rich Images */}
              <div className="w-full md:w-1/2 flex flex-col gap-4">
                <div className="aspect-square bg-gray-100 overflow-hidden border-2 border-black relative">
                  <img 
                    src={selectedDetailProduct.image} 
                    alt={selectedDetailProduct.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-3 right-3 bg-black text-white px-3.5 py-2 text-xs font-black border border-white">
                    صورة حقيقية للمنتج وتطابق 100٪
                  </div>
                </div>
                
                {/* Visual guarantee card */}
                <div className="bg-gray-50 p-4 border border-black text-xs text-black font-medium">
                  <span className="font-black text-black block mb-1">الضمان والواقعية الذكية:</span>
                  نضمن في متجر <span className="font-mono font-black text-black">VERTEX</span> أن الصور المعروضة تطابق الإكسسوارات والميزات التقنية المكتوبة بدقة تامة. لمزيد من الاستفسار تواصل معنا: <span className="font-black text-[#800000]">0540365657</span>
                </div>
              </div>

              {/* Right Side: Product specifications */}
              <div className="w-full md:w-1/2 flex flex-col">
                <span className="text-xs font-black text-[#800000] uppercase tracking-wider mb-2">
                  {selectedDetailProduct.categoryName}
                </span>

                <h2 className="text-xl sm:text-2xl font-black text-black mb-4">
                  {selectedDetailProduct.name}
                </h2>

                {/* Price tag */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="text-2xl font-black text-[#800000] font-mono">
                    {selectedDetailProduct.price} ر.س
                  </div>
                  {selectedDetailProduct.originalPrice && (
                    <div className="text-sm text-gray-500 line-through font-mono">
                      {selectedDetailProduct.originalPrice} ر.س
                    </div>
                  )}
                  <span className="px-2 py-0.5 bg-[#800000] text-white border border-black text-[10px] font-black">
                    متاح للدفع عند الاستلام
                  </span>
                </div>

                <p className="text-sm text-gray-700 leading-relaxed mb-6 font-medium">
                  {selectedDetailProduct.description}
                </p>

                {/* Key features */}
                <div className="mb-6">
                  <h4 className="text-xs font-black text-black mb-3 block">المزايا والمواصفات الرئيسية:</h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-gray-800 font-medium">
                    {selectedDetailProduct.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#800000] mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Technical Specifications Table */}
                <div className="mb-6">
                  <h4 className="text-xs font-black text-black mb-2 block">جدول المواصفات التفصيلي:</h4>
                  <div className="border-2 border-black overflow-hidden text-xs">
                    {Object.entries(selectedDetailProduct.specs).map(([key, val], idx) => (
                      <div 
                        key={idx} 
                        className={`flex justify-between p-3 ${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'} border-b border-black last:border-b-0`}
                      >
                        <span className="text-gray-600 font-black">{key}</span>
                        <span className="text-black font-black text-left">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fast Action */}
                <div className="flex items-center gap-3 mt-auto">
                  <button 
                    onClick={() => {
                      addToCart(selectedDetailProduct, 1);
                      setSelectedDetailProduct(null);
                      setIsCartOpen(true);
                    }}
                    className="flex-1 py-3 bg-[#800000] hover:bg-black text-white font-black border-2 border-black transition-all brutal-shadow flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    <span>أضف للسلة وافتح السلة</span>
                  </button>
                  
                  <a 
                    href="https://wa.me/966540365657" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-3 bg-white hover:bg-gray-100 border-2 border-black text-black transition-all brutal-shadow-sm"
                    title="استفسار سريع واتساب"
                  >
                    <Phone className="w-5 h-5 text-[#800000]" />
                  </a>
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal Overlay */}
      {isAddOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsAddOpen(false)}
        >
          <div 
            className="bg-white border-2 border-black w-full max-w-xl overflow-hidden brutal-shadow-lg relative my-8 flex flex-col text-right leading-relaxed text-black"
            onClick={(e) => e.stopPropagation()}
            id="add-product-modal"
          >
            {/* Header */}
            <div className="p-5 border-b-2 border-black flex items-center justify-between bg-black text-white">
              <button 
                onClick={() => setIsAddOpen(false)}
                className="p-2 bg-white hover:bg-gray-100 text-black border border-black rounded-none transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-yellow-300" />
                <h3 className="text-md font-black font-mono">إضافة منتج جديد يدوياً إلى المعرض</h3>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleAddProductSubmit} className="p-6 overflow-y-auto max-h-[80vh] space-y-4 bg-gray-50">
              
              <div>
                <label className="block text-xs font-black text-black mb-1">اسم المنتج *</label>
                <input 
                  type="text" 
                  required
                  placeholder="مثال: شاحن كبسولة ذكي هجين بقوة 65 واط"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full bg-white border-2 border-black p-2.5 text-xs sm:text-sm font-bold text-black focus:border-[#800000] outline-none text-right"
                />
              </div>

              <div id="product-price-inputs-grid" className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-black mb-1">السعر (ر.س) *</label>
                  <input 
                    id="new-product-price-input"
                    type="number" 
                    required
                    step="0.01"
                    placeholder="مثال: 129"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                    className="w-full bg-white border-2 border-black p-2.5 text-xs sm:text-sm font-bold text-black focus:border-[#800000] outline-none text-right"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1">السعر الأصلي (ر.س) (اختياري)</label>
                  <input 
                    id="new-product-original-price-input"
                    type="number" 
                    step="0.01"
                    placeholder="مثال: 199"
                    value={newProduct.originalPrice}
                    onChange={(e) => setNewProduct({...newProduct, originalPrice: e.target.value})}
                    className="w-full bg-white border-2 border-black p-2.5 text-xs sm:text-sm font-bold text-black focus:border-[#800000] outline-none text-right"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-black mb-1">قسم وتصنيف المنتج *</label>
                <select 
                  id="new-product-category-select"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({...newProduct, category: e.target.value as any})}
                  className="w-full bg-white border-2 border-black p-2.5 text-xs sm:text-sm font-black text-black focus:border-[#800000] outline-none text-right"
                >
                  <option value="phone">إكسسوارات الجوالات</option>
                  <option value="car">إكسسوارات السيارات</option>
                  <option value="lighting">إضاءات مكتبية</option>
                  <option value="trends">أشياء ترند</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="block text-xs font-black text-black mb-1">صورة المنتج *</label>
                
                {/* File Upload Box (Drag and Drop + Manual Select) */}
                <div 
                  id="admin-drag-drop-zone"
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed p-6 text-center transition-all relative ${
                    dragActive 
                      ? "border-[#800000] bg-red-50/50 scale-[1.01]" 
                      : "border-black bg-white hover:bg-gray-100"
                  }`}
                >
                  <input 
                    id="admin-file-upload-input"
                    type="file" 
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
                    <UploadCloud className="w-8 h-8 text-[#800000] animate-bounce" />
                    <p className="text-xs font-black text-black">اسحب وأسقط صورة المنتج هنا</p>
                    <p className="text-[10px] text-gray-500 font-bold">أو اضغط لتصفح الملفات بصيغة صور (PNG, JPG, WebP)</p>
                  </div>
                </div>

                {/* Combined Live Preview & Input Indicator */}
                {newProduct.image && (
                  <div id="image-upload-preview-container" className="border-2 border-black p-3 bg-white flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-20 h-20 border border-black overflow-hidden flex-shrink-0 bg-gray-100">
                      <img 
                        id="image-upload-preview-img"
                        src={newProduct.image} 
                        alt="Preview" 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 text-right w-full">
                      <p className="text-[11px] font-black text-[#800000] mb-1">تم تجهيز صورة المنتج بنجاح!</p>
                      <p className="text-[10px] text-gray-500 truncate max-w-[200px]" dir="ltr">
                        {newProduct.image.startsWith("data:") ? "صورة مستوردة من الملفات (Base64)" : newProduct.image}
                      </p>
                      <button
                        id="clear-uploaded-image-btn"
                        type="button"
                        onClick={() => setNewProduct({...newProduct, image: ""})}
                        className="mt-1 text-[10px] font-black text-red-700 underline hover:text-black"
                      >
                        إزالة الصورة والبدء من جديد
                      </button>
                    </div>
                  </div>
                )}

                {/* Fallback Manual URL input */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 mb-1">
                    أو بدلاً من ذلك، يمكنك كتابة رابط الصورة المباشر يدوياً:
                  </label>
                  <input 
                    id="admin-manual-image-url-input"
                    type="url" 
                    placeholder="مثال: https://images.unsplash.com/photo-..."
                    value={newProduct.image.startsWith("data:") ? "" : newProduct.image}
                    onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                    className="w-full bg-white border-2 border-black p-2.5 text-xs font-mono text-black focus:border-[#800000] outline-none text-left"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5 items-center justify-end">
                    <span className="text-[10px] text-gray-500 font-bold">صور مقترحة من الخادم:</span>
                    <button 
                      id="suggested-img-btn-1"
                      type="button"
                      onClick={() => setNewProduct({...newProduct, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80"})}
                      className="text-[10px] px-2 py-1 bg-white border border-black hover:bg-[#800000] hover:text-white font-bold"
                    >
                      هاتف ذكي
                    </button>
                    <button 
                      id="suggested-img-btn-2"
                      type="button"
                      onClick={() => setNewProduct({...newProduct, image: "https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=600&auto=format&fit=crop&q=80"})}
                      className="text-[10px] px-2 py-1 bg-white border border-black hover:bg-[#800000] hover:text-white font-bold"
                    >
                      سيارة مستوردة
                    </button>
                    <button 
                      id="suggested-img-btn-3"
                      type="button"
                      onClick={() => setNewProduct({...newProduct, image: "https://images.unsplash.com/photo-1507646227500-4d389b0012be?w=600&auto=format&fit=crop&q=80"})}
                      className="text-[10px] px-2 py-1 bg-white border border-black hover:bg-[#800000] hover:text-white font-bold"
                    >
                      إضاءة ليد
                    </button>
                    <button 
                      id="suggested-img-btn-4"
                      type="button"
                      onClick={() => setNewProduct({...newProduct, image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80"})}
                      className="text-[10px] px-2 py-1 bg-white border border-black hover:bg-[#800000] hover:text-white font-bold"
                    >
                      سماعة ترند
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-black mb-1">وصف موجز للمنتج</label>
                <textarea 
                  rows={2}
                  placeholder="اكتب نبذة شيقة ومحفزة عن مواصفات ومميزات المنتج..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full bg-white border-2 border-black p-2.5 text-xs sm:text-sm font-bold text-black focus:border-[#800000] outline-none text-right"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-black mb-1">الميزات الرئيسية (افصل بينها بفاصلة)</label>
                <input 
                  type="text" 
                  placeholder="أصلي 100%,شحن مجاني وسريع,غلاف مقاوم للصدمات"
                  value={newProduct.features}
                  onChange={(e) => setNewProduct({...newProduct, features: e.target.value})}
                  className="w-full bg-white border-2 border-black p-2.5 text-xs sm:text-sm font-bold text-black focus:border-[#800000] outline-none text-right"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-black mb-1">المواصفات الفنية تفصيلياً (اكتب سطر لكل منها كـ اسم:قيمة)</label>
                <textarea 
                  rows={2}
                  placeholder={`بلد الصنع: اليابان\nالقوة الكهربائية: 100 واط\nالمادة: سبائك الألومنيوم`}
                  value={newProduct.specs}
                  onChange={(e) => setNewProduct({...newProduct, specs: e.target.value})}
                  className="w-full bg-white border-2 border-black p-2.5 text-[11px] sm:text-xs font-mono text-black focus:border-[#800000] outline-none text-right"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 font-bold text-xs border-2 border-black"
                >
                  إلغاء الأمر
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-[#800000] hover:bg-black text-white font-black text-xs border-2 border-black"
                >
                  إدراج المنتج ومواءمته بالمتجر
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 5. Shopping Cart Sidebar Drawer Panel */}
      {isCartOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 flex justify-end"
          onClick={() => setIsCartOpen(false)}
        >
          <div 
            className="bg-white border-l-2 border-black w-full max-w-md h-full flex flex-col text-right text-black"
            onClick={(e) => e.stopPropagation()}
            id="shopping-cart-drawer"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b-2 border-black flex items-center justify-between bg-black text-white">
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-2 bg-white hover:bg-gray-100 text-black border border-black rounded-none transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-red-500" />
                <h2 className="text-lg font-black font-mono">سلة المشتريات</h2>
                <span className="px-2 py-0.5 bg-red-600 text-white text-xs font-black rounded-none font-mono">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>
            </div>

            {/* Empty state or list */}
            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#f4f4f4]">
                <div className="w-16 h-16 bg-white border-2 border-black flex items-center justify-center text-black mb-4 brutal-shadow-sm">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-black text-black mb-2">السلة فارغة حالياً</h3>
                <p className="text-xs text-gray-700 max-w-xs leading-relaxed font-bold">
                  تصفح 25 منتجاً من أروع إكسسوارات الهواتف والسيارات وإضاءات المكاتب والترندات وأضفها إلى السلة لتسوق سريع!
                </p>
                <button 
                  onClick={() => { setIsCartOpen(false); scrollToProducts(); }}
                  className="mt-6 px-6 py-2.5 bg-[#800000] border-2 border-black hover:bg-black text-white text-xs font-black transition-all cursor-pointer brutal-shadow"
                >
                  تصفح المنتجات الآن
                </button>
              </div>
            ) : (
              <>
                {/* List container */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#f4f4f4]">
                  {cart.map((item) => (
                    <div 
                      key={item.product.id}
                      className="bg-white border-2 border-black p-4 flex items-center gap-4 transition-all brutal-shadow-sm"
                    >
                      {/* Thumbnail */}
                      <div className="w-16 h-16 overflow-hidden bg-white border-2 border-black shrink-0">
                        <img 
                          src={item.product.image} 
                          alt={item.product.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Detail Body */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs sm:text-sm font-black text-black truncate leading-relaxed">
                          {item.product.name}
                        </h4>
                        <span className="text-[10px] text-gray-600 block mt-0.5 font-bold">
                          {item.product.categoryName}
                        </span>
                        
                        <div className="flex items-center justify-between mt-2">
                          {/* Price */}
                          <div className="text-xs font-black text-[#800000] font-mono">
                            {item.product.price * item.quantity} ر.س
                          </div>

                          {/* Controls */}
                          <div className="flex items-center gap-1.5 bg-white border-2 border-black p-1 scale-90">
                            <button 
                              onClick={() => updateQuantity(item.product.id, 1)}
                              className="p-1 hover:bg-gray-100 text-black font-black"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-black text-black px-2 font-mono">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.product.id, -1)}
                              className="p-1 hover:bg-gray-100 text-black font-black"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Remove btn */}
                      <button 
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-2 text-black hover:text-white hover:bg-red-600 border border-black rounded-none transition-all"
                        title="حذف من السلة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  ))}
                </div>

                {/* Subfooter */}
                <div className="p-6 bg-white border-t-2 border-black spacing-y-4">
                  <div className="flex justify-between items-center mb-4 text-sm">
                    <span className="text-gray-700 font-bold">المجموع الكلي للمشتريات:</span>
                    <span className="text-lg font-black text-[#800000] font-mono">{cartTotal} ر.س</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button 
                      onClick={clearCart}
                      className="py-2 px-3 border-2 border-black bg-white hover:bg-red-600 hover:text-white text-black font-black transition-all text-xs"
                    >
                      تفريغ السلة كاملة
                    </button>
                    <button 
                      onClick={() => setIsCartOpen(false)}
                      className="py-2 px-3 bg-white hover:bg-gray-100 text-black border-2 border-black text-xs font-black transition-all text-center"
                    >
                      مواصلة التسوق
                    </button>
                  </div>

                  <button 
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                    }}
                    className="w-full py-3.5 bg-[#800000] hover:bg-black text-white font-black border-2 border-black transition-all brutal-shadow text-center flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>الدفع وإرسال طلبي</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>

                  <div className="mt-3 text-center text-[10px] text-gray-500 font-bold">
                    ضمان جودة في الـ 25 منتجاً المتوفرة • الدفع عند الاستلام هو المتاح فقط
                  </div>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* 6. Checkout Overlay Form with Payment Logic */}
      {isCheckoutOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsCheckoutOpen(false)}
        >
          <div 
            className="bg-white border-2 border-black w-full max-w-3xl overflow-hidden brutal-shadow-lg relative max-h-[92vh] flex flex-col text-right leading-relaxed text-black"
            onClick={(e) => e.stopPropagation()}
            id="checkout-portal-modal"
          >
            {/* Header */}
            <div className="p-6 border-b-2 border-black flex items-center justify-between bg-black text-white">
              <button 
                onClick={() => setIsCheckoutOpen(false)}
                className="p-2 bg-white hover:bg-gray-100 text-black border border-black rounded-none transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-black font-mono">إكمال الطلب الآمن والدفع</h3>
              </div>
            </div>

            {/* Main scrollable layout */}
            <div className="overflow-y-auto p-6 sm:p-8 space-y-6 bg-[#f4f4f4]">
              
              {/* Cart Recap */}
              <div className="bg-white p-4 border-2 border-black text-xs brutal-shadow-sm">
                <span className="font-black text-black block mb-2 font-mono">تفاصيل الطلبات الحالية:</span>
                <div className="space-y-1">
                  {cart.map(item => (
                    <div key={item.product.id} className="flex justify-between text-gray-800 font-bold">
                      <span>{item.product.name} (عدد {item.quantity})</span>
                      <span className="font-black font-mono">{item.product.price * item.quantity} ر.س</span>
                    </div>
                  ))}
                  <div className="border-t-2 border-black mt-2.5 pt-2 flex justify-between font-black text-lg text-black">
                    <span>المجموع الإجمالي المطلوب سداده:</span>
                    <span className="text-[#800000] font-mono">{cartTotal} ر.س</span>
                  </div>
                </div>
              </div>

              {/* Form starts */}
              <form onSubmit={handleCheckoutSubmit} className="space-y-6">
                
                {/* 1. Client Shipping info */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-black border-r-4 border-[#800000] pr-2">معلومات المستلم ومكان التسليم:</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-700 mb-1.5 font-black">الاسم الثلاثي أو الثنائي بالكامل *</label>
                      <input 
                        type="text" 
                        name="name"
                        value={checkoutForm.name}
                        onChange={handleInputChange}
                        required
                        placeholder="مثال: عبدالرحمن الهلالي"
                        className="w-full bg-white border-2 border-black px-4 py-2 text-sm outline-none placeholder-gray-500 font-bold focus:border-[#800000]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-700 mb-1.5 font-black">رقم الجوال للتأكيد *</label>
                      <input 
                        type="tel" 
                        name="phone"
                        value={checkoutForm.phone}
                        onChange={handleInputChange}
                        required
                        placeholder="مثال: 0540365657"
                        className="w-full bg-white border-2 border-black px-4 py-2 text-sm outline-none placeholder-gray-500 text-left font-mono font-bold focus:border-[#800000]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-gray-700 mb-1.5 font-black">المدينة *</label>
                      <input 
                        type="text" 
                        name="city"
                        value={checkoutForm.city}
                        onChange={handleInputChange}
                        required
                        placeholder="الرياض، جدة، الدمام..."
                        className="w-full bg-white border-2 border-black px-4 py-2 text-sm outline-none placeholder-gray-500 font-bold focus:border-[#800000]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-gray-700 mb-1.5 font-black">العنوان السكني وتفاصيل الشارع والحي *</label>
                      <input 
                        type="text" 
                        name="address"
                        value={checkoutForm.address}
                        onChange={handleInputChange}
                        required
                        placeholder="مثال: حي النرجس، شارع الملك فهد، منزل رقم 14"
                        className="w-full bg-white border-2 border-black px-4 py-2 text-sm outline-none placeholder-gray-500 font-bold focus:border-[#800000]"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Interactive Payment Options Panel */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-black border-r-4 border-[#800000] pr-2">حدد طريقة الدفع المفضلة لديك:</h4>
                  
                  {/* Grid of payment triggers */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    
                    {/* COD (Valid item) */}
                    <button 
                      type="button"
                      onClick={() => { setSelectedPaymentMethod('cod'); }}
                      className={`p-4 border-2 border-black text-right transition-all flex flex-col justify-between h-24 brutal-shadow-sm ${selectedPaymentMethod === 'cod' ? 'bg-[#800000] text-white' : 'bg-white hover:bg-gray-100 text-black'}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'cod' ? 'border-white' : 'border-black'}`}>
                          {selectedPaymentMethod === 'cod' && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </span>
                        <span className={`text-[10px] font-black px-1.5 py-0.5 border ${selectedPaymentMethod === 'cod' ? 'bg-white text-[#800000] border-white' : 'bg-[#800000] text-white border-[#800000]'}`}>نشط ومفتوح</span>
                      </div>
                      <div>
                        <span className="text-xs font-black block">الدفع عند الاستلام</span>
                        <span className={`text-[9px] ${selectedPaymentMethod === 'cod' ? 'text-white/80' : 'text-gray-600'} font-bold`}>سدد نقداً فور الاستلام</span>
                      </div>
                    </button>

                    {/* Apple Pay */}
                    <button 
                      type="button"
                      onClick={() => { setSelectedPaymentMethod('apple-pay'); }}
                      className={`p-4 border-2 border-black text-right transition-all flex flex-col justify-between h-24 brutal-shadow-sm ${selectedPaymentMethod === 'apple-pay' ? 'bg-[#800000] text-white' : 'bg-white hover:bg-gray-100 text-black'}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'apple-pay' ? 'border-white' : 'border-black'}`}>
                          {selectedPaymentMethod === 'apple-pay' && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </span>
                        {/* Apple Pay logo render */}
                        <span className="text-xs font-mono font-black"> Pay</span>
                      </div>
                      <div>
                        <span className="text-xs font-black block">Apple Pay</span>
                        <span className={`text-[9px] ${selectedPaymentMethod === 'apple-pay' ? 'text-white/80' : 'text-gray-600'} font-bold`}>سداد فوري بنقرة</span>
                      </div>
                    </button>

                    {/* Google Pay */}
                    <button 
                      type="button"
                      onClick={() => { setSelectedPaymentMethod('google-pay'); }}
                      className={`p-4 border-2 border-black text-right transition-all flex flex-col justify-between h-24 brutal-shadow-sm ${selectedPaymentMethod === 'google-pay' ? 'bg-[#800000] text-white' : 'bg-white hover:bg-gray-100 text-black'}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'google-pay' ? 'border-white' : 'border-black'}`}>
                          {selectedPaymentMethod === 'google-pay' && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </span>
                        <span className="text-xs font-black font-mono">G Pay</span>
                      </div>
                      <div>
                        <span className="text-xs font-black block">Google Pay</span>
                        <span className={`text-[9px] ${selectedPaymentMethod === 'google-pay' ? 'text-white/80' : 'text-gray-600'} font-bold`}>شراء آمن عبر جوجل</span>
                      </div>
                    </button>

                    {/* Credit Card with card input */}
                    <button 
                      type="button"
                      onClick={() => { setSelectedPaymentMethod('credit-card'); }}
                      className={`p-4 border-2 border-black text-right transition-all flex flex-col justify-between h-24 brutal-shadow-sm ${selectedPaymentMethod === 'credit-card' ? 'bg-[#800000] text-white' : 'bg-white hover:bg-gray-100 text-black'}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'credit-card' ? 'border-white' : 'border-black'}`}>
                          {selectedPaymentMethod === 'credit-card' && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </span>
                        <span className="text-[9px] border p-0.5 font-mono font-black">مدى / فيزا</span>
                      </div>
                      <div>
                        <span className="text-xs font-black block">بطاقة مدى / فيزا</span>
                        <span className={`text-[9px] ${selectedPaymentMethod === 'credit-card' ? 'text-white/80' : 'text-gray-600'} font-bold`}>أدخل رقم البطاقة</span>
                      </div>
                    </button>

                    {/* Tabby */}
                    <button 
                      type="button"
                      onClick={() => { setSelectedPaymentMethod('tabby'); }}
                      className={`p-4 border-2 border-black text-right transition-all flex flex-col justify-between h-24 brutal-shadow-sm ${selectedPaymentMethod === 'tabby' ? 'bg-[#800000] text-white' : 'bg-white hover:bg-gray-100 text-black'}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'tabby' ? 'border-white' : 'border-black'}`}>
                          {selectedPaymentMethod === 'tabby' && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </span>
                        <span className="text-[10px] font-black">tabby</span>
                      </div>
                      <div>
                        <span className="text-xs font-black block">تابي (على 4 دفعات)</span>
                        <span className={`text-[9px] ${selectedPaymentMethod === 'tabby' ? 'text-white/80' : 'text-gray-600'} font-bold`}>قسّم فاتورتك شهرياً</span>
                      </div>
                    </button>

                    {/* Tamara */}
                    <button 
                      type="button"
                      onClick={() => { setSelectedPaymentMethod('tamara'); }}
                      className={`p-4 border-2 border-black text-right transition-all flex flex-col justify-between h-24 brutal-shadow-sm ${selectedPaymentMethod === 'tamara' ? 'bg-[#800000] text-white' : 'bg-white hover:bg-gray-100 text-black'}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'tamara' ? 'border-white' : 'border-black'}`}>
                          {selectedPaymentMethod === 'tamara' && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </span>
                        <span className="text-[10px] font-black mr-auto">تمارة</span>
                      </div>
                      <div>
                        <span className="text-xs font-black block">تمارة (تسهيل السداد)</span>
                        <span className={`text-[9px] ${selectedPaymentMethod === 'tamara' ? 'text-white/80' : 'text-gray-600'} font-bold`}>سدد على دفعات ميسرة</span>
                      </div>
                    </button>

                    {/* Company direct pay */}
                    <button 
                      type="button"
                      onClick={() => { setSelectedPaymentMethod('company'); }}
                      className={`p-4 border-2 border-black text-right transition-all flex flex-col justify-between h-24 brutal-shadow-sm ${selectedPaymentMethod === 'company' ? 'bg-[#800000] text-white' : 'bg-white hover:bg-gray-100 text-black'}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'company' ? 'border-white' : 'border-black'}`}>
                          {selectedPaymentMethod === 'company' && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </span>
                        <span className="text-[9px] font-mono font-black">VERTEX Direct</span>
                      </div>
                      <div>
                        <span className="text-xs font-black block">حساب الشركة المباشر</span>
                        <span className={`text-[9px] ${selectedPaymentMethod === 'company' ? 'text-white/80' : 'text-gray-600'} font-bold`}>حوالة باسم متجر فيرتكس</span>
                      </div>
                    </button>

                    {/* Mada (مدى) block */}
                    <button 
                      type="button"
                      onClick={() => { setSelectedPaymentMethod('mada'); }}
                      className={`p-4 border-2 border-black text-right transition-all flex flex-col justify-between h-24 brutal-shadow-sm ${selectedPaymentMethod === 'mada' ? 'bg-[#800000] text-white' : 'bg-white hover:bg-gray-100 text-black'}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'mada' ? 'border-white' : 'border-black'}`}>
                          {selectedPaymentMethod === 'mada' && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </span>
                        <span className="text-[10px] font-black">Mada</span>
                      </div>
                      <div>
                        <span className="text-xs font-black block">مدى (mada)</span>
                        <span className={`text-[9px] ${selectedPaymentMethod === 'mada' ? 'text-white/80' : 'text-gray-600'} font-bold`}>تحويل رسمي محلي</span>
                      </div>
                    </button>

                  </div>
                </div>

                {/* Sub-inputs dependent on credit card */}
                {selectedPaymentMethod === 'credit-card' && (
                  <div className="bg-white p-6 border-2 border-black block brutal-shadow animate-slide-up space-y-4">
                    <span className="text-xs text-red-600 flex items-center gap-1.5 font-black mb-3">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      ملاحظة الأمان: الدفع الآمن معطل بسبب حماية التحقق، يرجى كتابة البيانات أدناه لمراجعة المشكلة.
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-gray-700 mb-1.5 font-black">رقم بطاقة مدى أو الفيزا المكتوب *</label>
                        <input 
                          type="text" 
                          name="cardNumber"
                          value={checkoutForm.cardNumber}
                          onChange={handleInputChange}
                          required={selectedPaymentMethod === 'credit-card'}
                          placeholder="4000 1234 5678 9010"
                          maxLength={19}
                          className="w-full bg-white border-2 border-black px-4 py-2 text-sm text-left font-mono outline-none font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-700 mb-1.5 font-black">تاريخ الانتهاء *</label>
                        <input 
                          type="text" 
                          name="cardExpiry"
                          value={checkoutForm.cardExpiry}
                          onChange={handleInputChange}
                          required={selectedPaymentMethod === 'credit-card'}
                          placeholder="MM/YY"
                          className="w-full bg-white border-2 border-black px-4 py-2 text-sm text-left font-mono outline-none font-bold"
                        />
                      </div>
                    </div>

                    <div className="w-1/3">
                      <label className="block text-xs text-gray-700 mb-1.5 font-black">رقم التحقق (CVV) *</label>
                      <input 
                        type="password" 
                        name="cardCVV"
                        value={checkoutForm.cardCVV}
                        onChange={handleInputChange}
                        required={selectedPaymentMethod === 'credit-card'}
                        placeholder="***"
                        maxLength={3}
                        className="w-full bg-white border-2 border-black px-4 py-2 text-sm text-left font-mono outline-none font-bold"
                      />
                    </div>
                  </div>
                )}

                {/* Live Error Banner Display */}
                {checkoutError && (
                  <div className="bg-red-50 border-2 border-red-700 p-4 text-xs sm:text-sm text-red-700 flex items-start gap-2.5 brutal-shadow-sm">
                    <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold block">تنبيه النظام:</span>
                      <span className="font-black">{checkoutError}</span>
                    </div>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="flex items-center gap-4 pt-4 border-t-2 border-black">
                  <button 
                    type="submit"
                    disabled={!!checkoutError && selectedPaymentMethod !== 'credit-card'}
                    className={`flex-1 py-3.5 text-sm font-black transition-all border-2 border-black flex items-center justify-center gap-2 cursor-pointer brutal-shadow ${
                      (checkoutError && selectedPaymentMethod !== 'credit-card') 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' 
                        : 'bg-[#800000] hover:bg-black text-white'
                    }`}
                  >
                    <span>
                      {selectedPaymentMethod === 'cod' 
                        ? 'تأكيد ودفع عند الاستلام (شحن مجاني)' 
                        : 'إرسال طلب الدفع الفوري'}
                    </span>
                    <Check className="w-4.5 h-4.5" />
                  </button>
                  
                  <button 
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="px-6 py-3.5 bg-white hover:bg-gray-105 border-2 border-black text-xs font-black text-black brutal-shadow-sm"
                  >
                    إلغاء والعودة
                  </button>
                </div>

              </form>
            </div>

          </div>
        </div>
      )}

      {/* 7. Receipt System / Invoice Modal Box (الفاتورة) */}
      {checkoutSuccessInvoice && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setCheckoutSuccessInvoice(null)}
        >
          <div 
            className="bg-white text-black border-2 border-black w-full max-w-xl brutal-shadow-lg relative flex flex-col overflow-hidden text-right leading-relaxed"
            onClick={(e) => e.stopPropagation()}
            id="success-invoice-rendered-page"
          >
            {/* Pulsating Processing Banner at the very top */}
            <div className="bg-[#800000] text-white px-5 py-3 flex items-center justify-between z-10 shrink-0 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-2xl bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-none h-3 w-3 bg-white"></span>
                </span>
                <span className="text-sm font-black tracking-wider font-mono">قيد التنفيذ (Processing)</span>
              </div>
              <span className="text-xs font-mono font-black">{checkoutSuccessInvoice.orderId}</span>
            </div>

            {/* Print Friendly Body Area */}
            <div className="p-6 sm:p-10 flex-1 overflow-y-auto space-y-6 text-xs sm:text-sm bg-white">
              
              {/* Receipt Header Block */}
              <div className="text-center space-y-2 border-b-2 border-black pb-5">
                <div className="w-16 h-16 bg-black text-white flex items-center justify-center mx-auto text-3xl font-mono font-black border-2 border-black brutal-shadow-sm">
                  V
                </div>
                <h2 className="text-2xl font-black text-black tracking-wider font-mono">فاتورة مشتريات متجر VERTEX</h2>
                <span className="text-[10px] text-gray-600 block font-bold">عبدالرحمن الهلالي بالتواكت مع متجر فيرتكس</span>
                <div className="text-xs text-white bg-black px-3 py-1 inline-block font-mono mt-1 font-black">
                  تاريخ تحرير الطلب: {checkoutSuccessInvoice.date}
                </div>
              </div>

              {/* Status Alert */}
              <div className="bg-white border-2 border-black p-4 text-black space-y-1 brutal-shadow-sm">
                <span className="font-black text-[#800000] text-[13px] block">حالة الشحنة والطلب:</span>
                <p className="text-[11px] text-gray-800 leading-normal font-bold">
                  طلبك مسجل بنجاح بالمستلم وحالته <span className="font-extrabold underline text-[#800000]">قيد التنفيذ والمراجعة</span>. سيتم تحضيره وشحنه فورا. السداد سيكون يدوياً نقداً عند تسليم المندوب لكم في العنوان المذكور.
                </p>
              </div>

              {/* Customer and Contact Details */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-black text-black border-r-4 border-[#800000] pr-1.5 uppercase tracking-wide">بيانات التسليم والاتصال:</h4>
                <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 bg-gray-50 p-4 border-2 border-black text-xs text-black font-semibold">
                  <div>
                    <span className="text-gray-500 block text-[10px] font-black">الاسم الكامل للعميل</span>
                    <span className="font-black text-black">{checkoutSuccessInvoice.form.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] font-black">رقم تواصل العميل</span>
                    <span className="font-black text-black font-mono">{checkoutSuccessInvoice.form.phone}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] font-black">المدينة المستلمة</span>
                    <span className="font-black text-black">{checkoutSuccessInvoice.form.city}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] font-black">العنوان والحي السكني</span>
                    <span className="font-black text-black">{checkoutSuccessInvoice.form.address}</span>
                  </div>
                  <div className="col-span-2 border-t border-gray-300 pt-2 mt-1">
                    <span className="text-gray-500 block text-[10px] font-black">رقم هاتف التواصل للتاجر</span>
                    <span className="font-black text-[#800000] text-sm tracking-wider font-mono">0540365657</span>
                  </div>
                </div>
              </div>

              {/* Items Grid */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-black border-r-4 border-[#800000] pr-1.5 uppercase tracking-wide">المنتجات التي طلبها:</h4>
                <div className="border-2 border-black overflow-hidden bg-white">
                  <div className="bg-black p-3 flex justify-between font-black text-white text-[11px]">
                    <span>اسم المنتج وتصنيفه</span>
                    <div className="flex gap-8">
                      <span className="w-12 text-center">الكمية</span>
                      <span className="w-20 text-left">السعر الإجمالي</span>
                    </div>
                  </div>
                  <div className="divide-y divide-black max-h-48 overflow-y-auto">
                    {checkoutSuccessInvoice.items.map((item, idx) => (
                      <div key={idx} className="p-3 flex justify-between text-black items-center text-[12px] font-bold">
                        <span className="font-black block truncate max-w-[200px] sm:max-w-[300px]">
                          {item.product.name}
                        </span>
                        <div className="flex gap-8 items-center shrink-0">
                          <span className="w-12 text-center font-mono font-black text-gray-700">x{item.quantity}</span>
                          <span className="w-20 text-left font-mono font-black text-[#800000]">{item.product.price * item.quantity} ر.س</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-gray-100 p-4 flex justify-between font-black text-black text-sm border-t-2 border-black">
                    <span>المجموع الإجمالي للفاتورة (مع الضريبة والتامين)</span>
                    <span className="text-[#800000] font-mono">{checkoutSuccessInvoice.total} ر.س</span>
                  </div>
                </div>
              </div>

              {/* Thank you note */}
              <div className="text-center pt-4 border-t-2 border-dashed border-black space-y-1">
                <p className="text-lg font-black text-[#800000] font-mono">شكرا لثقتك</p>
                <p className="text-[10px] text-gray-600 font-bold">تم تسجيل فاتورتك بنجاح في قاعدة متجر فيرتكس. نتطلع لتكرار زيارتك دائماً!</p>
              </div>

            </div>

            {/* Success Actions */}
            <div className="p-4 bg-gray-50 border-t-2 border-black flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => window.print()}
                className="py-2.5 px-4 bg-black hover:bg-gray-800 text-white text-xs font-black border-2 border-black flex items-center justify-center gap-1.5 cursor-pointer brutal-shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة أو حفظ كملف PDF</span>
              </button>
              
              <a 
                href={`https://wa.me/966540365657?text=مرحباً، لقد أرسلت طلباً برقم ${checkoutSuccessInvoice.orderId} بقيمة ${checkoutSuccessInvoice.total} ر.س من متجر فيرتكس باسم العميل ${checkoutSuccessInvoice.form.name}. يرجى تأكيده للتوصيل.`}
                target="_blank" 
                rel="noopener noreferrer"
                className="py-2.5 px-4 bg-[#800000] hover:bg-black text-white text-xs font-black border-2 border-black flex-1 flex items-center justify-center gap-1.5 text-center cursor-pointer brutal-shadow"
              >
                <Share2 className="w-4 h-4" />
                <span>إرسال الطلب والتواصل بالواتساب</span>
              </a>

              <button 
                onClick={() => setCheckoutSuccessInvoice(null)}
                className="py-2.5 px-4 bg-white hover:bg-gray-100 text-black border-2 border-black text-xs font-black"
              >
                إغلاق الفاتورة
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 8. Floating Action Sidebar Contact Button (Visible everywhere) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
        {/* Cart Quick floating badge */}
        {cart.length > 0 && (
          <button 
            onClick={() => setIsCartOpen(true)}
            className="p-4 bg-[#800000] hover:bg-black text-white border-2 border-black shadow-[4px_4px_0px_#000000] transition-all cursor-pointer relative group flex items-center justify-center scale-95"
            title="فتح السلة المعلقة"
          >
            <ShoppingBag className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -left-1 bg-white text-[#800020] text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border border-[#800020]">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </button>
        )}

        {/* WhatsApp direct customer line */}
        <a 
          href="https://wa.me/966540365657" 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-4 bg-emerald-600 hover:bg-emerald-500 hover:scale-110 text-white rounded-full shadow-lg transition-transform flex items-center justify-center relative group"
          title="خدمة العملاء واتساب 0540365657"
          id="floating-whatsapp-btn"
        >
          <span className="absolute right-0 top-0 bottom-0 left-0 bg-emerald-500 rounded-full animate-ping opacity-25 scale-125 z-[-1]"></span>
          <Phone className="w-6 h-6" />
          
          {/* Tooltip description */}
          <div className="absolute right-14 bg-zinc-950 text-white text-xs py-2 px-3 rounded-xl border border-zinc-800 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl flex items-center gap-2">
            <span>تواصل مباشر:</span>
            <span className="font-bold font-mono tracking-wider">0540365657</span>
          </div>
        </a>
      </div>

      {/* 9. Footer Section */}
      <footer className="bg-black text-white border-t-2 border-black py-12 mt-auto relative z-10 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-center">
          
          {/* Top of Footer (Names and Details as explicitly requested by USER) */}
          <div className="space-y-4">
            <h4 className="text-red-400 text-xs font-black uppercase tracking-widest">مطور ومسؤول متجر فيرتكس الرسمي</h4>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              عبدالرحمن الهلالي و VERTEX
            </h2>
            <p className="max-w-xl mx-auto text-xs text-slate-400 font-medium">
              جميع المنتجات المعروضة مجربة ومطابقة للمواصفات الفنية المدرجة 100٪. يسعدنا تقديم الخدمة الفائقة والموثوقة لكافة مدن ومحافظات المملكة.
            </p>
            
            {/* Contact numbers */}
            <div className="flex justify-center items-center gap-6 text-xs text-slate-300">
              <a href="tel:0540365657" className="hover:text-white transition-colors flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-red-500" />
                <span>الهاتف: 0540365657</span>
              </a>
              <span>•</span>
              <a href="https://wa.me/966540365657" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                <span>واتساب الدعم الفني: 0540365657</span>
              </a>
            </div>
          </div>

          {/* Payment Method vector Logos at bottom (as requested explicitly by USER: "وحط شعارات طرق الدفع اسفل موقع تحت") */}
          <div className="space-y-4 pt-6 border-t border-zinc-900">
            <h5 className="text-[11px] text-slate-500 font-bold tracking-wider uppercase">طرق السداد المعتمدة والمحمية بالمتجر</h5>
            
            <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6" id="payment-logos-footer-rack">
              
              {/* Apple Pay logo vector rendering */}
              <div className="px-3.5 py-1.5 bg-white border-2 border-black text-black flex items-center gap-1.5 text-[11px] font-black font-mono cursor-default brutal-shadow-sm" title="Apple Pay">
                <span className="text-sm"></span>
                <span>Pay</span>
              </div>

              {/* Google pay */}
              <div className="px-3.5 py-1.5 bg-white border-2 border-black text-black flex items-center gap-1.5 text-[11px] font-black font-mono cursor-default brutal-shadow-sm" title="Google Pay">
                <span className="text-blue-600">G</span>
                <span className="text-red-600">o</span>
                <span className="text-yellow-600">o</span>
                <span className="text-blue-600">g</span>
                <span className="text-green-600">l</span>
                <span className="text-red-500">e</span>
                <span className="text-black font-black ml-0.5">Pay</span>
              </div>

              {/* Mada (مدى) Card */}
              <div className="px-3.5 py-1.5 bg-white border-2 border-black text-black flex items-center gap-1.5 text-[11px] font-black cursor-default brutal-shadow-sm" title="بطاقة مدى الوطنية">
                <span className="text-[10px] text-blue-600 font-mono">mada</span>
                <span className="font-serif text-[10px]">مدى</span>
              </div>

              {/* Visa */}
              <div className="px-3.5 py-1.5 bg-white border-2 border-black text-blue-800 flex items-center text-[11px] font-black italic font-mono cursor-default brutal-shadow-sm" title="Visa Card">
                <span>VISA</span>
              </div>

              {/* Mastercard */}
              <div className="px-3.5 py-1.5 bg-white border-2 border-black text-black flex items-center gap-1 text-[11px] font-black cursor-default brutal-shadow-sm" title="Mastercard">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block mr-0.5 scale-110"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block -mr-1 scale-110"></span>
                <span className="font-mono text-[10px] ml-1">mastercard</span>
              </div>

              {/* Tabby */}
              <div className="px-3.5 py-1.5 bg-white border-2 border-black text-teal-800 flex items-center text-[11px] font-black font-mono cursor-default brutal-shadow-sm" title="Tabby">
                <span>tabby</span>
              </div>

              {/* Tamara */}
              <div className="px-3.5 py-1.5 bg-white border-2 border-black text-amber-700 flex items-center text-[11px] font-black cursor-default brutal-shadow-sm" title="Tamara">
                <span>تمارة</span>
              </div>

              {/* Cash On Delivery */}
              <div className="px-3.5 py-1.5 bg-white border-2 border-black text-emerald-800 flex items-center gap-1 text-[10px] font-black cursor-default brutal-shadow-sm" title="الدفع عند الاستلام">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                <span>الدفع عند الاستلام</span>
              </div>

            </div>
          </div>

          {/* Copyright notice */}
          <div className="text-[10px] text-slate-600 pt-4 border-t border-zinc-900">
            &copy; {new Date().getFullYear()} متجر VERTEX للأجهزة الفخمة. جميع الحقوق محفوظة لـ عبدالرحمن الهلالي &VERTEX.
          </div>

        </div>
      </footer>

      </div> {/* Closure for our flex-1 flex flex-col min-w-0 div wrapper */}
    </div>
  );
}

import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { getAuthFromCookies } from "@/lib/auth";

export async function POST(request){
    try{
        const auth = await getAuthFromCookies();

        if(!auth){
            return NextResponse.json({mwssage:"Not authorized"} , {status:401})
        }

        const {message} = await request.json()

        if(!message){
            return NextResponse.json(
                {message:"Message required"},
                {status:400}
            )
        }

        await connectDB()

        const cleanMessage = message.trim().toLowerCase();

        const greetings = [
            "hi",
            "hello",
            "hey",
            "greetings",
            "who are you",
            "what can you do",
        ];

        if(greetings.includes(cleanMessage) || cleanMessage.length < 2){
           return NextResponse.json({
        reply:
          "Hi! I'm your shopping assistant. You can search for products by name like 'iPhone', 'Laptop', or 'Shoes'.",
        products: [],
        timestamp: new Date().toISOString(),
      });
        }

        const stopWords = [
                "i",
      "want",
      "buy",
      "looking",
      "for",
      "show",
      "me",
      "find",
      "search",
      "get",
      "a",
      "an",
      "the",
      "under",
      "over",
      "price",
      "cost",
      "cheap",
      "expensive",
        ];

         const words = cleanMessage.split(/\s+/);
    const keywords = words.filter(
      (w) => !stopWords.includes(w) && w.length > 2
    );

  
    if (keywords.length === 0) {
      return NextResponse.json({
        reply:
          "I'm not sure what you're looking for. Try typing a product name like 'iPhone 15' or 'Samsung'.",
        products: [],
        timestamp: new Date().toISOString(),
      });
    }

     const priceMatch = message.match(/(\d+)/);
    let query = { isActive: true };

    const searchConditions = keywords.map((k) => ({
      $or: [
        { title: { $regex: k, $options: "i" } },
        { category: { $regex: k, $options: "i" } },
      ],
    }));

    if (searchConditions.length > 0) {
      query.$and = searchConditions;
    }

    
    if (cleanMessage.includes("under") && priceMatch) {
      query.price = { ...query.price, $lte: Number(priceMatch[0]) };
    }
    if (cleanMessage.includes("over") && priceMatch) {
      query.price = { ...query.price, $gte: Number(priceMatch[0]) };
    }


    const products = await Product.find(query)
      .select("title price currency imageUrl category") 
      .limit(10); 
      
    let reply = `Found ${products.length} products for "${message}".`;
    if (products.length === 0) {
      reply = `Sorry, I couldn't find any products matching "${message}". Please try another keyword.`;
    } else {
      reply = `I found these products for you:`;
    }

    return NextResponse.json({
      reply,
      products,
      timestamp: new Date().toISOString(),
    });



        
    }catch(err){
        console.error("Chat error" , err)
        return NextResponse.json(
            {message:"Server error"},
            {status:500}
        )
    }
}
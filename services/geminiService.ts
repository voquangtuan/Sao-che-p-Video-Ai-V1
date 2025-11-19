import { GoogleGenAI, Type, Schema } from "@google/genai";
import { fileToGenerativePart } from "./utils";
import { VideoAnalysis } from "../types";

const MODEL_NAME = "gemini-2.5-flash";

// Schema updated with strict descriptions
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "Tiêu đề ngắn gọn, khách quan cho video",
    },
    summary: {
      type: Type.STRING,
      description: "Tóm tắt nội dung sự kiện diễn ra trong video (Tiếng Việt)",
    },
    style: {
      type: Type.STRING,
      description: "Phong cách hình ảnh (Real footage, Animation, 3D render, v.v.)",
    },
    scenes: {
      type: Type.ARRAY,
      description: "Danh sách các cảnh quay (Scenes). TUYỆT ĐỐI tuân thủ giới hạn thời gian cho từng cảnh.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER, description: "Số thứ tự cảnh" },
          startTime: { type: Type.STRING, description: "Thời gian bắt đầu (MM:SS)" },
          startTimeSeconds: { type: Type.NUMBER, description: "Thời gian bắt đầu (giây)" },
          endTime: { type: Type.STRING, description: "Thời gian kết thúc (MM:SS)" },
          visualDescription: { 
            type: Type.STRING, 
            description: "Liệt kê chi tiết vật lý (Physical Audit). KHÔNG kể chuyện. Ghi rõ: Màu sắc, Vị trí, Chất liệu, Hướng chuyển động." 
          },
          imagePrompt: { type: Type.STRING, description: "Prompt tiếng Anh thuần túy mô tả vật lý (Physical description) để tạo ảnh. Tập trung vào chi tiết thị giác." },
          cameraAngle: { type: Type.STRING, description: "Góc máy (Close-up, Wide, Medium...)" },
          dialogue: { type: Type.STRING, description: "Lời thoại chính xác từng từ, đặt trong ngoặc kép. Ví dụ: \"Xin chào\". Nếu không: 'Không có'." },
          voiceDescription: { type: Type.STRING, description: "Mô tả giọng nói (Nam/Nữ, Trầm/Bổng...). Nếu không: 'Không có'." },
          sound: { type: Type.STRING, description: "Mô tả âm thanh nền/Hiệu ứng thực tế. Nếu không: 'Không có'." },
        },
        required: ["id", "startTime", "startTimeSeconds", "endTime", "visualDescription", "imagePrompt", "cameraAngle", "dialogue", "voiceDescription", "sound"],
      },
    },
  },
  required: ["title", "summary", "style", "scenes"],
};

export const analyzeVideo = async (file: File, maxDuration: number, customApiKey?: string): Promise<VideoAnalysis> => {
  try {
    const apiKey = customApiKey || process.env.API_KEY;
    
    if (!apiKey) {
      throw new Error("Vui lòng nhập Google AI API Key để tiếp tục.");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const base64Data = await fileToGenerativePart(file);

    const prompt = `
      Bạn là một hệ thống "Computer Vision & Audio Extraction Engine" (Máy trích xuất hình ảnh & âm thanh).
      Bạn KHÔNG phải là nhà văn. Bạn là một máy ghi dữ liệu.

      NHIỆM VỤ CỦA BẠN:
      Phân tách video thành các cảnh (scenes) và trích xuất dữ liệu thô chính xác 100% so với video gốc.

      QUY TẮC BẮT BUỘC (STRICT RULES):

      1. **TÁCH CẢNH (SCENE DETECTION)**:
         - Cắt cảnh ngay lập tức khi có sự thay đổi góc máy (Shot change) hoặc thay đổi bố cục.
         - **Độ dài tối đa**: ${maxDuration} giây. Nếu một cảnh quay liên tục (Long take) dài hơn ${maxDuration}s, HÃY CẮT NÓ RA làm đôi một cách logic.
         - Thời gian (Start/End) phải chính xác từng giây.

      2. **LỜI THOẠI (DIALOGUE)** - QUAN TRỌNG NHẤT:
         - **BẮT BUỘC**: Mọi lời thoại trích xuất phải được đặt trong dấu ngoặc kép kép "".
         - Ví dụ đúng: "Xin chào các bạn"
         - Ví dụ sai: Xin chào các bạn
         - Ghi lại chính xác từng từ (verbatim).
         - Nếu chỉ có nhạc hoặc tiếng ồn, ghi: 'Không có'.

      3. **MÔ TẢ HÌNH ẢNH (VISUAL FIDELITY)**:
         - Mô tả chính xác những gì mắt thấy, không suy diễn cảm xúc.
         - Cấu trúc mô tả:
           [Bối cảnh chi tiết] + [Nhân vật (Trang phục, Màu sắc, Kiểu tóc)] + [Hành động cụ thể] + [Góc máy].
         - Ví dụ: "Phòng họp vách kính, ánh sáng trắng. Nam thanh niên mặc áo sơ mi xanh nhạt, tay cầm bút bi đen. Anh ta gật đầu nhẹ." (Không dùng: "Anh ta tỏ vẻ đồng ý").

      4. **ÂM THANH (SOUND)**:
         - Phân biệt rõ Âm nhạc (BGM) và Tiếng động (SFX).

      Hãy xử lý video như một biên bản hiện trường: Khô khan, Chính xác, Chi tiết.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      }
    });

    const text = response.text;
    if (!text) throw new Error("Không nhận được phản hồi từ AI");

    return JSON.parse(text) as VideoAnalysis;
  } catch (error) {
    console.error("Lỗi phân tích video:", error);
    throw error;
  }
};
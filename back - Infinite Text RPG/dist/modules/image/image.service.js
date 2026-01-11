"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let ImageService = class ImageService {
    configService;
    cacheDir = path.join(process.cwd(), 'cache/images');
    replicate;
    constructor(configService) {
        this.configService = configService;
        if (!fs.existsSync(this.cacheDir)) {
            fs.mkdirSync(this.cacheDir, { recursive: true });
        }
    }
    async getOrGenerateImage(sessionId, narration, scenario) {
        const cached = this.getCachedImage(sessionId);
        if (cached) {
            return {
                imageUrl: cached.imageUrl,
                cached: true,
                prompt: cached.prompt,
                generatedAt: cached.generatedAt,
            };
        }
        const prompt = this.buildPrompt(narration, scenario);
        const imageUrl = await this.generateImageWithReplicate(prompt);
        this.cacheImage(sessionId, imageUrl, prompt);
        return {
            imageUrl,
            cached: false,
            prompt,
            generatedAt: new Date().toISOString(),
        };
    }
    getCachedImage(sessionId) {
        const cacheFile = path.join(this.cacheDir, `${sessionId}.json`);
        try {
            if (fs.existsSync(cacheFile)) {
                const data = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
                const expiresAt = new Date(data.expiresAt);
                if (expiresAt > new Date()) {
                    return data;
                }
                fs.unlinkSync(cacheFile);
            }
        }
        catch (error) {
            console.error('Error reading cache:', error);
        }
        return null;
    }
    cacheImage(sessionId, imageUrl, prompt) {
        const cacheFile = path.join(this.cacheDir, `${sessionId}.json`);
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);
        const cacheEntry = {
            imageUrl,
            prompt,
            generatedAt: new Date().toISOString(),
            expiresAt: expiresAt.toISOString(),
        };
        try {
            fs.writeFileSync(cacheFile, JSON.stringify(cacheEntry, null, 2));
        }
        catch (error) {
            console.error('Error writing cache:', error);
        }
    }
    async generateImageWithReplicate(prompt) {
        const apiKey = this.configService.get('REPLICATE_API_KEY');
        if (!apiKey) {
            console.warn('REPLICATE_API_KEY not configured. Using placeholder image.');
            return `https://via.placeholder.com/512x512?text=${encodeURIComponent(prompt.substring(0, 50))}`;
        }
        try {
            const response = await axios_1.default.post('https://api.replicate.com/v1/predictions', {
                version: 'db21e45d3f7023abc9e46f0be655ce83d07aab4d82c94265dcc95ffb2de02081',
                input: {
                    prompt,
                    num_inference_steps: 25,
                    guidance_scale: 7.5,
                    scheduler: 'DPMSolverMultistep',
                },
            }, {
                headers: {
                    Authorization: `Token ${apiKey}`,
                    'Content-Type': 'application/json',
                },
            });
            let prediction = response.data;
            const maxAttempts = 60;
            let attempts = 0;
            while (prediction.status !== 'succeeded' &&
                prediction.status !== 'failed' &&
                attempts < maxAttempts) {
                await new Promise((resolve) => setTimeout(resolve, 1000));
                attempts++;
                const pollResponse = await axios_1.default.get(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
                    headers: { Authorization: `Token ${apiKey}` },
                });
                prediction = pollResponse.data;
            }
            if (prediction.status === 'succeeded' && prediction.output) {
                return prediction.output[0];
            }
            throw new common_1.BadRequestException(`Image generation failed: ${prediction.error || 'Unknown error'}`);
        }
        catch (error) {
            const axiosError = error;
            console.error('Replicate API Error:', {
                status: axiosError.response?.status,
                data: axiosError.response?.data,
                message: axiosError.message,
            });
            throw new common_1.BadRequestException('Failed to generate image. Please try again later.');
        }
    }
    buildPrompt(narration, scenario) {
        const styleMap = {
            fantasy: 'fantasy art, medieval, magic, detailed, high quality, painted',
            scifi: 'sci-fi, futuristic, neon, cyberpunk, digital art, high detail',
            cyberpunk: 'cyberpunk, neon lights, dystopian, detailed, 2077',
            mystery: 'noir, detective, mystery, moody lighting, detailed',
        };
        const style = styleMap[scenario] || 'digital art, detailed';
        const narrativeSnippet = narration.substring(0, 100);
        return `${narrativeSnippet}. ${style}. Professional quality, trending on artstation, 8k, highly detailed`;
    }
    async clearExpiredCache() {
        let clearedCount = 0;
        try {
            const files = fs.readdirSync(this.cacheDir);
            for (const file of files) {
                const filePath = path.join(this.cacheDir, file);
                const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
                if (new Date(data.expiresAt) < new Date()) {
                    fs.unlinkSync(filePath);
                    clearedCount++;
                }
            }
        }
        catch (error) {
            console.error('Error clearing expired cache:', error);
        }
        return clearedCount;
    }
    getCacheStats() {
        try {
            const files = fs.readdirSync(this.cacheDir);
            const totalSize = files.reduce((sum, file) => {
                const filePath = path.join(this.cacheDir, file);
                const stat = fs.statSync(filePath);
                return sum + stat.size;
            }, 0);
            const sizeInMB = (totalSize / 1024 / 1024).toFixed(2);
            return {
                totalCached: files.length,
                cacheDir: this.cacheDir,
                size: `${sizeInMB} MB`,
            };
        }
        catch (error) {
            console.error('Error getting cache stats:', error);
            return {
                totalCached: 0,
                cacheDir: this.cacheDir,
                size: '0 MB',
            };
        }
    }
};
exports.ImageService = ImageService;
exports.ImageService = ImageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ImageService);
//# sourceMappingURL=image.service.js.map
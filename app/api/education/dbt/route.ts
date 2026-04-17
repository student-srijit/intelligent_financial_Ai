import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongodb';

interface EducationDocument {
  _id?: { toString(): string };
  type?: string;
  contentId?: string;
  schemeId?: string;
  language?: string;
  title?: string | Record<string, string>;
  description?: Record<string, string>;
  content?: string | Record<string, { text?: string }>;
  eligibility?: string[];
  howToApply?: string;
  benefits?: string[];
  practicalExamples?: string[];
  dbtInfo?: {
    eligibility?: string[];
    benefits?: string[];
    applicationProcess?: string[];
  };
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const SUPPORTED_LANGUAGES = ['hi', 'ta', 'te', 'gu', 'bn', 'kn'] as const;
type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

function toSupportedLanguage(language: string): SupportedLanguage {
  const normalized = language.toLowerCase().split('-')[0] as SupportedLanguage;
  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized;
  }

  return 'hi';
}

function getLocalizedText(value: string | Record<string, string> | undefined, language: SupportedLanguage): string {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  return value[language] || value.hi || '';
}

function getLocalizedContent(
  value: string | Record<string, { text?: string }> | undefined,
  language: SupportedLanguage
): string {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  return value[language]?.text || value.hi?.text || '';
}

export async function GET(request: NextRequest) {
  try {
    const db = await connectDB();
    const collection = db.collection<EducationDocument>('educational_content');

    const language = toSupportedLanguage(request.nextUrl.searchParams.get('language') || 'hi');
    const schemeType = request.nextUrl.searchParams.get('type') || 'all';

    const query: Record<string, unknown> = {
      type: { $in: ['dbt', 'dbt_guide'] },
      isActive: { $ne: false },
    };

    const hasSingleLanguageDocuments = await collection.countDocuments({
      type: { $in: ['dbt', 'dbt_guide'] },
      language,
      isActive: { $ne: false },
    });

    if (hasSingleLanguageDocuments > 0) {
      query.language = language;
    }

    if (schemeType !== 'all') {
      query.$or = [{ schemeId: schemeType }, { contentId: schemeType }];
    }

    const content = await collection.find(query).toArray();

    if (!content || content.length === 0) {
      return NextResponse.json(
        { error: 'No DBT content found for this language' },
        { status: 404 }
      );
    }

    // Format response for easy consumption by voice assistant
    const formattedContent = content.map((item) => ({
      id: item._id?.toString() || item.contentId || item.schemeId || `${Date.now()}`,
      schemeId: item.schemeId || item.contentId || 'general-dbt',
      name: getLocalizedText(item.title, language),
      description: getLocalizedContent(item.content, language),
      eligibility: item.eligibility || item.dbtInfo?.eligibility || [],
      howToApply: item.howToApply || item.dbtInfo?.applicationProcess?.join(' ') || '',
      benefits: item.benefits || item.dbtInfo?.benefits || [],
      language,
      voiceEnabled: true,
      practicalExamples: item.practicalExamples || [],
    }));

    return NextResponse.json({
      success: true,
      count: formattedContent.length,
      language,
      schemes: formattedContent
    });
  } catch (error) {
    console.error('[v0] DBT education error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch DBT information' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await connectDB();
    const collection = db.collection<EducationDocument>('educational_content');

    const body = await request.json();
    const {
      language,
      schemeId,
      title,
      content,
      eligibility,
      howToApply,
      benefits,
      practicalExamples
    } = body as {
      language?: string;
      schemeId?: string;
      title?: string;
      content?: string;
      eligibility?: string[];
      howToApply?: string;
      benefits?: string[];
      practicalExamples?: string[];
    };

    // Validate required fields
    if (!language || !schemeId || !title || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const normalizedLanguage = toSupportedLanguage(language);

    // Check for duplicates
    const existing = await collection.findOne({
      schemeId,
      language: normalizedLanguage,
      type: 'dbt',
      isActive: { $ne: false },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Content already exists for this scheme and language' },
        { status: 409 }
      );
    }

    const newContent: EducationDocument = {
      contentId: `dbt_${schemeId}_${normalizedLanguage}`,
      type: 'dbt',
      language: normalizedLanguage,
      schemeId,
      title,
      content,
      eligibility: eligibility || [],
      howToApply: howToApply || '',
      benefits: benefits || [],
      practicalExamples: practicalExamples || [],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await collection.insertOne(newContent);

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
      message: 'Educational content created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('[v0] DBT creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create DBT content' },
      { status: 500 }
    );
  }
}

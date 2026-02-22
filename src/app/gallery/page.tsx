"use client";

import { useState, useEffect, useCallback } from "react";
import { JobCard } from "./_components/JobCard";
import { JobDetailModal } from "./_components/JobDetailModal";
import { ProJobCard } from "./_components/ProJobCard";
import { ProJobDetailModal } from "./_components/ProJobDetailModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, Layers, AlertCircle, Sparkles, Wand2 } from "lucide-react";
import { GalleryJobSummary, GalleryResponse, ProJobSummary, ProGalleryResponse } from "@/types/gallery";
import { C } from "@/lib/colors";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

type Tab = 'standard' | 'pro';

// ── Reusable grid skeleton ──────────────────────────────────────────────────
function GridSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                    <Skeleton className="h-[200px] w-full rounded-2xl" style={{ backgroundColor: `${C.sage}33` }} />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px] rounded-lg" style={{ backgroundColor: `${C.sage}22` }} />
                        <Skeleton className="h-4 w-[200px] rounded-lg" style={{ backgroundColor: `${C.sage}22` }} />
                    </div>
                </div>
            ))}
        </div>
    );
}

// ── Error state ─────────────────────────────────────────────────────────────
function ErrorState({ onRetry }: { onRetry: () => void }) {
    return (
        <div
            className="flex flex-col items-center justify-center h-64 text-center space-y-4 rounded-2xl border-2 border-dashed"
            style={{ borderColor: '#fca5a5', backgroundColor: '#1a0808' }}
        >
            <div className="p-3 rounded-full" style={{ backgroundColor: '#3b1010' }}>
                <AlertCircle className="h-6 w-6" style={{ color: '#fca5a5' }} />
            </div>
            <div>
                <h3 className="text-lg font-medium" style={{ color: '#fca5a5' }}>Failed to load gallery</h3>
                <p className="text-sm" style={{ color: '#f87171' }}>There was a problem connecting to the server.</p>
            </div>
            <Button
                variant="outline"
                onClick={onRetry}
                className="rounded-xl cursor-pointer"
                style={{ borderColor: '#7f1d1d', color: '#fca5a5', backgroundColor: 'transparent' }}
            >
                Try Again
            </Button>
        </div>
    );
}

// ── Empty state ─────────────────────────────────────────────────────────────
function EmptyState({ label }: { label: string }) {
    return (
        <div
            className="flex flex-col items-center justify-center h-96 border-2 border-dashed rounded-2xl text-center space-y-4"
            style={{ borderColor: `${C.sage}33`, backgroundColor: C.forest }}
        >
            <div className="p-6 rounded-full" style={{ backgroundColor: `${C.sage}22` }}>
                <Layers className="h-10 w-10" style={{ color: C.sage }} />
            </div>
            <div>
                <h3 className="text-lg font-semibold" style={{ color: C.mint }}>No videos found</h3>
                <p className="max-w-sm mt-1 mx-auto" style={{ color: C.sage }}>
                    {label}
                </p>
            </div>
        </div>
    );
}

// ── Pagination ───────────────────────────────────────────────────────────────
function Pagination({
    page, totalPages, total, label,
    onPrev, onNext,
}: {
    page: number; totalPages: number; total: number; label: string;
    onPrev: () => void; onNext: () => void;
}) {
    return (
        <div className="flex items-center justify-between pt-6" style={{ borderTop: `1px solid ${C.sage}33` }}>
            <p className="text-sm" style={{ color: C.sage }}>
                Page {page} of {totalPages} &bull; Total {total} {label}
            </p>
            <div className="flex items-center space-x-2">
                <Button
                    variant="outline" size="sm" onClick={onPrev} disabled={page === 1}
                    className="rounded-xl cursor-pointer"
                    style={{ borderColor: `${C.sage}55`, color: C.forest }}
                >
                    <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                <Button
                    variant="outline" size="sm" onClick={onNext} disabled={page >= totalPages}
                    className="rounded-xl cursor-pointer"
                    style={{ borderColor: `${C.sage}55`, color: C.forest }}
                >
                    Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
            </div>
        </div>
    );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function GalleryPage() {
    const [activeTab, setActiveTab] = useState<Tab>('standard');

    // Standard gallery state
    const [stdPage, setStdPage] = useState(1);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const [gallery, setGallery] = useState<GalleryResponse | null>(null);
    const [stdLoading, setStdLoading] = useState(true);
    const [stdError, setStdError] = useState(false);

    // Pro gallery state
    const [proPage, setProPage] = useState(1);
    const [selectedProJobId, setSelectedProJobId] = useState<string | null>(null);
    const [proGallery, setProGallery] = useState<ProGalleryResponse | null>(null);
    const [proLoading, setProLoading] = useState(false);
    const [proError, setProError] = useState(false);

    const fetchGallery = useCallback(async (p: number) => {
        setStdLoading(true);
        setStdError(false);
        try {
            const res = await fetch(`${API_URL}/api/v1/gallery/jobs?page=${p}&limit=30`, {
                method: 'GET', credentials: 'include',
            });
            const json = await res.json();
            if (res.ok) setGallery(json.data);
            else setStdError(true);
        } catch {
            setStdError(true);
        } finally {
            setStdLoading(false);
        }
    }, []);

    const fetchProGallery = useCallback(async (p: number) => {
        setProLoading(true);
        setProError(false);
        try {
            const res = await fetch(`${API_URL}/api/v1/gallery/jobs?page=${p}&limit=30&type=pro`, {
                method: 'GET', credentials: 'include',
            });
            const json = await res.json();
            if (res.ok) setProGallery(json.data);
            else setProError(true);
        } catch {
            setProError(true);
        } finally {
            setProLoading(false);
        }
    }, []);

    useEffect(() => { fetchGallery(stdPage); }, [stdPage, fetchGallery]);

    // Fetch pro tab on first switch
    useEffect(() => {
        if (activeTab === 'pro' && !proGallery && !proLoading) {
            fetchProGallery(proPage);
        }
    }, [activeTab, proGallery, proLoading, proPage, fetchProGallery]);

    useEffect(() => {
        if (activeTab === 'pro') fetchProGallery(proPage);
    }, [proPage]); // eslint-disable-line react-hooks/exhaustive-deps

    const stdJobs = gallery?.jobs || [];
    const proJobs = proGallery?.jobs || [];

    return (
        <div className="space-y-8 p-4 md:p-6 max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="text-center space-y-2">
                <div
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide mb-3"
                    style={{ backgroundColor: C.mint, color: C.medium }}
                >
                    <Sparkles className="w-3.5 h-3.5" />
                    Your Work
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight" style={{ color: C.mint }}>
                    Assets Gallery
                </h1>
                <p style={{ color: C.sage }}>
                    Browse, manage, and download your AI-generated assets.
                </p>
            </div>

            {/* Tabs */}
            {/* <div className="flex justify-center">
            <div
                className="flex items-center gap-1 p-1 rounded-xl w-fit"
                style={{ backgroundColor: C.dark }}
            >
                <button
                    onClick={() => setActiveTab('standard')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                    style={{
                        backgroundColor: activeTab === 'standard' ? C.forest : 'transparent',
                        color: activeTab === 'standard' ? C.mint : C.sage,
                    }}
                >
                    <Wand2 className="w-4 h-4" />
                    Video Generator
                </button>
                <button
                    onClick={() => setActiveTab('pro')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                    style={{
                        backgroundColor: activeTab === 'pro' ? C.forest : 'transparent',
                        color: activeTab === 'pro' ? C.mint : C.sage,
                    }}
                >
                    <Sparkles className="w-4 h-4" />
                    Pro Video
                </button>
            </div>
            </div> */}

            {/* ── Standard Tab ── */}
            {activeTab === 'standard' && (
                <>
                    <div className="min-h-[500px]">
                        {stdLoading ? <GridSkeleton />
                            : stdError ? <ErrorState onRetry={() => fetchGallery(stdPage)} />
                            : stdJobs.length === 0 ? <EmptyState label="You haven't generated any videos yet. Start a new campaign to see your results here." />
                            : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {stdJobs.map((job: GalleryJobSummary) => (
                                        <JobCard key={job.id} job={job} onClick={setSelectedJobId} />
                                    ))}
                                </div>
                            )}
                    </div>
                    {!stdLoading && gallery && stdJobs.length > 0 && (
                        <Pagination
                            page={stdPage} totalPages={gallery.meta.totalPages}
                            total={gallery.meta.total} label="campaigns"
                            onPrev={() => setStdPage((p) => Math.max(1, p - 1))}
                            onNext={() => setStdPage((p) => Math.min(gallery.meta.totalPages, p + 1))}
                        />
                    )}
                </>
            )}

            {/* ── Pro Tab ── */}
            {activeTab === 'pro' && (
                <>
                    <div className="min-h-[500px]">
                        {proLoading ? <GridSkeleton />
                            : proError ? <ErrorState onRetry={() => fetchProGallery(proPage)} />
                            : proJobs.length === 0 ? <EmptyState label="You haven't generated any Pro videos yet. Go to Pro Video to get started." />
                            : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {proJobs.map((job: ProJobSummary) => (
                                        <ProJobCard key={job.id} job={job} onClick={setSelectedProJobId} />
                                    ))}
                                </div>
                            )}
                    </div>
                    {!proLoading && proGallery && proJobs.length > 0 && (
                        <Pagination
                            page={proPage} totalPages={proGallery.meta.totalPages}
                            total={proGallery.meta.total} label="pro videos"
                            onPrev={() => setProPage((p) => Math.max(1, p - 1))}
                            onNext={() => setProPage((p) => Math.min(proGallery.meta.totalPages, p + 1))}
                        />
                    )}
                </>
            )}

            {/* Modals */}
            <JobDetailModal
                isOpen={!!selectedJobId}
                onClose={() => setSelectedJobId(null)}
                jobId={selectedJobId}
                onDeleted={() => fetchGallery(stdPage)}
            />
            <ProJobDetailModal
                isOpen={!!selectedProJobId}
                onClose={() => setSelectedProJobId(null)}
                jobId={selectedProJobId}
            />
        </div>
    );
}
